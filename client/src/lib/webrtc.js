/**
 * WebRTC peer connection manager
 * Handles peer-to-peer communication as a fallback/enhancement
 */

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

export class WebRTCManager {
  constructor(socket, onDataReceived) {
    this.socket = socket;
    this.peers = new Map(); // peerId -> RTCPeerConnection
    this.dataChannels = new Map(); // peerId -> RTCDataChannel
    this.onDataReceived = onDataReceived;

    this._setupSignaling();
  }

  _setupSignaling() {
    this.socket.on('webrtc:offer', async ({ senderId, offer }) => {
      await this._handleOffer(senderId, offer);
    });

    this.socket.on('webrtc:answer', async ({ senderId, answer }) => {
      const peer = this.peers.get(senderId);
      if (peer) {
        await peer.setRemoteDescription(new RTCSessionDescription(answer));
      }
    });

    this.socket.on('webrtc:ice-candidate', async ({ senderId, candidate }) => {
      const peer = this.peers.get(senderId);
      if (peer && candidate) {
        await peer.addIceCandidate(new RTCIceCandidate(candidate));
      }
    });
  }

  _createPeerConnection(peerId) {
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.socket.emit('webrtc:ice-candidate', {
          targetId: peerId,
          candidate: event.candidate,
        });
      }
    };

    pc.ondatachannel = (event) => {
      this._setupDataChannel(peerId, event.channel);
    };

    pc.onconnectionstatechange = () => {
      console.log(`[WebRTC] Connection state with ${peerId}: ${pc.connectionState}`);
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        this.removePeer(peerId);
      }
    };

    this.peers.set(peerId, pc);
    return pc;
  }

  _setupDataChannel(peerId, channel) {
    channel.onopen = () => {
      console.log(`[WebRTC] Data channel open with ${peerId}`);
    };

    channel.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.onDataReceived?.(peerId, data);
      } catch (e) {
        console.error('[WebRTC] Failed to parse data:', e);
      }
    };

    channel.onclose = () => {
      console.log(`[WebRTC] Data channel closed with ${peerId}`);
    };

    this.dataChannels.set(peerId, channel);
  }

  async createOffer(peerId) {
    const pc = this._createPeerConnection(peerId);

    const channel = pc.createDataChannel('codeSync', {
      ordered: true,
    });
    this._setupDataChannel(peerId, channel);

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    this.socket.emit('webrtc:offer', {
      targetId: peerId,
      offer: pc.localDescription,
    });
  }

  async _handleOffer(senderId, offer) {
    const pc = this._createPeerConnection(senderId);

    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    this.socket.emit('webrtc:answer', {
      targetId: senderId,
      answer: pc.localDescription,
    });
  }

  sendToAll(data) {
    const message = JSON.stringify(data);
    for (const [, channel] of this.dataChannels) {
      if (channel.readyState === 'open') {
        channel.send(message);
      }
    }
  }

  sendToPeer(peerId, data) {
    const channel = this.dataChannels.get(peerId);
    if (channel?.readyState === 'open') {
      channel.send(JSON.stringify(data));
    }
  }

  removePeer(peerId) {
    this.dataChannels.get(peerId)?.close();
    this.dataChannels.delete(peerId);
    this.peers.get(peerId)?.close();
    this.peers.delete(peerId);
  }

  destroy() {
    for (const [peerId] of this.peers) {
      this.removePeer(peerId);
    }
  }
}
