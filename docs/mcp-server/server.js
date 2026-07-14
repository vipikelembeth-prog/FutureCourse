#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { ListResourcesRequestSchema, ReadResourceRequestSchema, ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import fs from 'fs/promises';
import path from 'path';

const VAULT_PATH = 'd:\\Fun Project\\docs';

const server = new Server(
  { name: 'obsidian-vault', version: '1.0.0' },
  { capabilities: { resources: {}, tools: {} } }
);

// List resources (markdown files)
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  const notes = [];
  async function walk(dir) {
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
          await walk(path.join(dir, entry.name));
        } else if (entry.name.endsWith('.md')) {
          const filePath = path.join(dir, entry.name);
          const relativePath = path.relative(VAULT_PATH, filePath);
          notes.push({
            uri: `obsidian://${relativePath.replace(/\\/g, '/')}`,
            name: entry.name,
            mimeType: 'text/markdown'
          });
        }
      }
    } catch (err) {
      console.error(`Error reading ${dir}:`, err);
    }
  }
  await walk(VAULT_PATH);
  return { resources: notes };
});

// Read a resource
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  try {
    const notePath = request.params.uri.replace('obsidian://', '');
    const fullPath = path.join(VAULT_PATH, notePath);
    const content = await fs.readFile(fullPath, 'utf-8');
    return {
      contents: [{ uri: request.params.uri, mimeType: 'text/markdown', text: content }]
    };
  } catch (err) {
    return {
      contents: [{ uri: request.params.uri, mimeType: 'text/plain', text: `Error: ${err.message}` }]
    };
  }
});

// List tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'search_vault',
        description: 'Search vault for keyword',
        inputSchema: {
          type: 'object',
          properties: { query: { type: 'string', description: 'Search term' } },
          required: ['query']
        }
      },
      {
        name: 'list_files',
        description: 'List all markdown files in vault',
        inputSchema: { type: 'object', properties: {} }
      }
    ]
  };
});

// Call tool
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  try {
    if (name === 'search_vault') {
      return await searchVault(args.query);
    } else if (name === 'list_files') {
      return await listFiles();
    }
    return { content: [{ type: 'text', text: `Unknown tool: ${name}` }] };
  } catch (err) {
    return { content: [{ type: 'text', text: `Error: ${err.message}` }], isError: true };
  }
});

async function searchVault(query) {
  const results = [];
  const q = query.toLowerCase();
  async function search(dir) {
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
          await search(path.join(dir, entry.name));
        } else if (entry.name.endsWith('.md')) {
          const content = await fs.readFile(path.join(dir, entry.name), 'utf-8');
          if (content.toLowerCase().includes(q)) {
            results.push(entry.name);
          }
        }
      }
    } catch (err) {}
  }
  await search(VAULT_PATH);
  return {
    content: [{ type: 'text', text: `Found ${results.length} matches:\n${results.map(r => `- ${r}`).join('\n')}` }]
  };
}

async function listFiles() {
  const files = [];
  async function walk(dir) {
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
          await walk(path.join(dir, entry.name));
        } else if (entry.name.endsWith('.md')) {
          const rel = path.relative(VAULT_PATH, path.join(dir, entry.name));
          files.push(rel.replace(/\\/g, '/'));
        }
      }
    } catch (err) {}
  }
  await walk(VAULT_PATH);
  return {
    content: [{ type: 'text', text: `Vault files:\n${files.map(f => `- ${f}`).join('\n')}` }]
  };
}

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('MCP Server started');
}

main().catch(console.error);
