# Obsidian + MCP Setup Guide for FutureCourse

This guide walks you through setting up Obsidian with MCP integration for the FutureCourse project.

---

## Step 1: Install Obsidian

### Option A: Windows Store (Easiest)
```powershell
# Install via Windows Store
winget install Obsidian.Obsidian
```

### Option B: Direct Download
1. Visit https://obsidian.md/download
2. Download for Windows
3. Run installer
4. Follow prompts

**Verify Installation:**
```powershell
# Check if Obsidian is installed
Get-ChildItem "$env:LOCALAPPDATA\Programs\Obsidian" -ErrorAction SilentlyContinue
```

---

## Step 2: Create Obsidian Vault

1. **Open Obsidian**
2. Click **"Create new vault"**
3. Name: `FutureCourse`
4. Location: `d:\Fun Project\docs`
5. Click **Create**

You should see:
```
FutureCourse Vault
├── 00-Overview/
├── 01-Architecture/
├── 02-User-Stories/
├── 03-API-Endpoints/
├── 04-Database/
├── 05-Components/
├── 06-DevOps/
├── 07-Decisions/
└── 08-Bugs-Fixed/
```

---

## Step 3: Install MCP Server

The MCP server is pre-configured in `docs/mcp-server/`. You need to install dependencies.

### Installation Steps

**Step 3a: Navigate to MCP Server Directory**
```powershell
cd "d:\Fun Project\docs\mcp-server"
```

**Step 3b: Install Node.js (if not already installed)**
```powershell
# Check if Node is installed
node --version

# If not installed, install via winget
winget install OpenJS.NodeJS
```

**Step 3c: Install MCP Dependencies**
```powershell
cd "d:\Fun Project\docs\mcp-server"
npm install
```

**Verify Installation:**
```powershell
ls node_modules | grep model
# Should see: @modelcontextprotocol
```

---

## Step 4: Configure Claude Desktop to Use MCP

### Option A: Use Pre-Made Config (Easiest)

The file `d:\Fun Project\claude_desktop_config.json` is already created.

**Copy it to Claude's config directory:**

**Windows:**
```powershell
# Copy to Claude Desktop config location
Copy-Item "d:\Fun Project\claude_desktop_config.json" `
  "$env:APPDATA\Claude\claude_desktop_config.json"
```

### Option B: Manual Configuration

If you prefer to manually set it up:

1. Open: `%APPDATA%\Claude\claude_desktop_config.json`
2. Add this under `mcpServers`:

```json
{
  "mcpServers": {
    "obsidian-vault": {
      "command": "node",
      "args": ["d:\\Fun Project\\docs\\mcp-server\\server.js"],
      "disabled": false
    }
  }
}
```

3. Save the file
4. **Restart Claude Desktop**

---

## Step 5: Test the MCP Connection

### In Claude Desktop

Once you've restarted Claude Desktop, test the connection:

```
Claude: Can you list all the user stories in my Obsidian vault?

# Claude should respond with:
# - US-001-UserRegistration.md
# - US-002-UserAuth.md
```

Try these commands:

**1. List all notes:**
```
Can you list all the markdown notes in my Obsidian vault?
```

**2. Search for user stories:**
```
Search my vault for all notes with #feature tag
```

**3. Read a specific note:**
```
Read the US-001-UserRegistration.md note and summarize it
```

**4. Find related documents:**
```
What notes are related to "User Authentication"?
```

**5. Get vault structure:**
```
Show me the structure of my Obsidian vault
```

---

## Step 6: Start Using Obsidian

### In Obsidian App

1. **Open Obsidian**
2. Click on vault: **FutureCourse**
3. Browse notes in left sidebar
4. Click any note to view
5. Click `[[links]]` to navigate between notes
6. Use search (Ctrl+Shift+F) to find notes
7. View graph (Ctrl+Alt+G) to see connections

### Writing Notes

**Template for new user story:**
```markdown
---
id: US-XXX
title: Feature Name
type: feature
status: active
priority: high
related: [[Related-Note]]
---

# US-XXX: Feature Name

## User Story
As a **[role]**, I want to **[action]**,
so that **[benefit]**.

## Acceptance Criteria
- [ ] Criterion 1
- [ ] Criterion 2

## Deployment Notes
- [ ] Database migration
- [ ] Environment variable
```

---

## Step 7: Use with Claude Code

You can also use Claude Code to read your vault notes:

```powershell
# In Claude Code terminal
cd "d:\Fun Project"

# Ask Claude to read notes
# "Read d:\Fun Project\docs\02-User-Stories\US-001-UserRegistration.md"
# "Search d:\Fun Project\docs for all user stories"
```

---

## Troubleshooting

### Issue: MCP Server Won't Start
```
Error: Cannot find module '@modelcontextprotocol/sdk'
```

**Fix:**
```powershell
cd "d:\Fun Project\docs\mcp-server"
npm install
```

### Issue: Claude Desktop Can't Connect to MCP
```
Error: Failed to connect to obsidian-vault
```

**Fix:**
1. Check config file: `%APPDATA%\Claude\claude_desktop_config.json`
2. Verify path: `d:\Fun Project\docs\mcp-server\server.js` exists
3. Restart Claude Desktop completely
4. Check Windows Defender isn't blocking Node.js

### Issue: Obsidian Vault Not Found
```
Error: ENOENT: no such file or directory
```

**Fix:**
1. Ensure vault path: `d:\Fun Project\docs` exists
2. Ensure at least one .md file exists
3. Restart Obsidian

### Issue: Links Not Working in Obsidian
```
Links show as red (unresolved)
```

**Fix:**
1. Check note file name matches link: `[[US-001-UserRegistration]]` → file must be `US-001-UserRegistration.md`
2. Check spelling
3. Restart Obsidian

---

## Quick Commands

**Obsidian Shortcuts:**
```
Ctrl+K        — Create new note
Ctrl+O        — Open note
Ctrl+Shift+F  — Search vault
Ctrl+Alt+G    — Graph view
Ctrl+,        — Settings
```

**Claude MCP Commands:**
```
"List all notes"
"Search for #bug"
"Show me the vault structure"
"Find notes related to 'User Authentication'"
"Read [filename].md"
```

---

## Next Steps

1. ✅ Install Obsidian
2. ✅ Create vault at `d:\Fun Project\docs`
3. ✅ Install MCP server dependencies
4. ✅ Configure Claude Desktop
5. **→ Start writing user stories and architecture notes**
6. **→ Ask Claude questions about your system**
7. **→ Share vault with team (push to GitHub)**

---

## File Structure After Setup

```
d:\Fun Project\
├── docs\                          (Obsidian Vault)
│   ├── .obsidian\
│   │   └── vault.json
│   ├── mcp-server\
│   │   ├── package.json
│   │   ├── server.js
│   │   └── node_modules\
│   ├── 00-Overview\
│   ├── 01-Architecture\
│   ├── 02-User-Stories\
│   ├── 03-API-Endpoints\
│   ├── 04-Database\
│   ├── 05-Components\
│   ├── 06-DevOps\
│   ├── 07-Decisions\
│   ├── 08-Bugs-Fixed\
│   └── README.md
├── claude_desktop_config.json     (Claude config)
└── OBSIDIAN_SETUP.md             (This file)
```

---

## Support

If you encounter issues:
1. Check paths are correct (no spaces in paths, backslashes work on Windows)
2. Verify Node.js is installed: `node --version`
3. Verify MCP dependencies: `cd mcp-server && npm ls`
4. Check Claude Desktop logs: `%APPDATA%\Claude\logs\`
5. Restart Claude Desktop after any config changes

---

**Created:** 2026-06-09  
**Last Updated:** 2026-06-09
