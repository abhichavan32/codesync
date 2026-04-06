/**
 * Language detection and configuration utilities
 */

export const LANGUAGE_MAP = {
  js: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  py: 'python',
  cpp: 'cpp',
  c: 'c',
  h: 'c',
  hpp: 'cpp',
  java: 'java',
  html: 'html',
  css: 'css',
  json: 'json',
  md: 'markdown',
  xml: 'xml',
  sql: 'sql',
  sh: 'shell',
  bash: 'shell',
  rb: 'ruby',
  go: 'go',
  rs: 'rust',
  php: 'php',
  yml: 'yaml',
  yaml: 'yaml',
  txt: 'plaintext',
};

export const LANGUAGE_ICONS = {
  javascript: '🟨',
  typescript: '🔷',
  python: '🐍',
  cpp: '⚙️',
  c: '⚙️',
  java: '☕',
  html: '🌐',
  css: '🎨',
  json: '📋',
  markdown: '📝',
  xml: '📄',
  sql: '🗃️',
  shell: '💻',
  ruby: '💎',
  go: '🐹',
  rust: '🦀',
  php: '🐘',
  yaml: '⚙️',
  plaintext: '📄',
};

export function getLanguageFromFileName(fileName) {
  const ext = fileName.split('.').pop()?.toLowerCase();
  return LANGUAGE_MAP[ext] || 'plaintext';
}

export function getLanguageIcon(language) {
  return LANGUAGE_ICONS[language] || '📄';
}

export const FILE_TEMPLATES = {
  javascript: '// New JavaScript file\n',
  typescript: '// New TypeScript file\n',
  python: '# New Python file\n',
  cpp: '// New C++ file\n#include <iostream>\n\nint main() {\n    return 0;\n}\n',
  java: '// New Java file\npublic class Main {\n    public static void main(String[] args) {\n        \n    }\n}\n',
  html: '<!DOCTYPE html>\n<html lang="en">\n<head>\n    <meta charset="UTF-8">\n    <title>Document</title>\n</head>\n<body>\n    \n</body>\n</html>\n',
  css: '/* New CSS file */\n',
  json: '{\n  \n}\n',
  markdown: '# New Document\n',
  plaintext: '',
};
