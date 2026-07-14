# Obsidian + MCP Setup Checklist

## What's Already Done ✅

- [x] Created Obsidian vault folder structure at `d:\Fun Project\docs\`
- [x] Created initial user stories (US-001, US-002)
- [x] Created architecture decision documents
- [x] Created MCP server code (`docs/mcp-server/server.js`)
- [x] Created Claude Desktop config file
- [x] Created this setup guide

---

## What You Need to Do (Next Steps)

### 1. Install Obsidian (5 minutes)

```powershell
# Option A: Via Windows Package Manager (Recommended)
winget install Obsidian.Obsidian

# Option B: Download from https://obsidian.md/download
```

**Verify:**
```powershell
Get-ChildItem "$env:LOCALAPPDATA\Programs\Obsidian" -ErrorAction SilentlyContinue
```

**Expected Output:** Should see Obsidian folder with version info

---

### 2. Open Obsidian & Create Vault (3 minutes)

1. **Launch Obsidian** (Start Menu → Obsidian)
2. Click **"Create new vault"**
3. Fill in:
   - Name: `FutureCourse`
   - Location: `d:\Fun Project\docs`
4. Click **Create**

**Expected:** Obsidian opens with file explorer showing your notes

---

### 3. Install Node.js (if needed) (5 minutes)

Check if you have Node.js:
```powershell
node --version
```

**If not installed:**
```powershell
winget install OpenJS.NodeJS
```

**Verify:**
```powershell
node --version
# Expected: v18.0.0 or higher
```

---

### 4. Install MCP Server Dependencies (2 minutes)

```powershell
# Navigate to MCP server folder
cd "d:\Fun Project\docs\mcp-server"

# Install dependencies
npm install
```

**Expected Output:**
```
added 42 packages, and audited 43 packages
```

**Verify:**
```powershell
ls node_modules | grep model
# Should show: @modelcontextprotocol
```

---

### 5. Configure Claude Desktop (2 minutes)

Copy the pre-made config to Claude's settings:

```powershell
# Copy config file
Copy-Item "d:\Fun Project\claude_desktop_config.json" `
  "$env:APPDATA\Claude\claude_desktop_config.json" `
  -Force
```

**Or manually:**
1. Open: `%APPDATA%\Claude\claude_desktop_config.json`
2. Paste this if empty:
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
3. Save

---

### 6. Restart Claude Desktop (1 minute)

1. Close Claude Desktop completely
2. Open Claude Desktop again
3. Open a new conversation

---

### 7. Test MCP Connection (2 minutes)

In Claude Desktop, try these:

**Test 1: List notes**
```
Can you list all the markdown notes in my Obsidian vault?
```

**Expected Response:**
```
I found the following notes in your vault:
- README.md
- 00-Overview/Project-Overview.md
- 02-User-Stories/US-001-UserRegistration.md
- 02-User-Stories/US-002-UserAuth.md
- 07-Decisions/Decision-UseJWT.md
```

**Test 2: Search notes**
```
Search my vault for all user stories
```

**Test 3: Read a specific note**
```
Read my US-001-UserRegistration.md note and tell me the acceptance criteria
```

---

## Total Time: ~20 minutes

| Step | Time | Status |
|------|------|--------|
| Install Obsidian | 5 min | ⏳ To Do |
| Create vault | 3 min | ⏳ To Do |
| Install Node.js | 5 min | ⏳ To Do (if needed) |
| Install MCP deps | 2 min | ⏳ To Do |
| Configure Claude | 2 min | ⏳ To Do |
| Restart Claude | 1 min | ⏳ To Do |
| Test | 2 min | ⏳ To Do |

---

## Troubleshooting

### Claude can't connect to MCP
```
Error: Failed to start MCP server obsidian-vault
```

**Fix:**
1. Close Claude Desktop
2. Verify: `d:\Fun Project\docs\mcp-server\server.js` exists
3. Verify: `d:\Fun Project\docs\mcp-server\node_modules\` exists
4. Open Claude Desktop again

### Obsidian won't start
```
Obsidian installation failed
```

**Fix:**
```powershell
# Uninstall and reinstall
winget uninstall Obsidian.Obsidian
winget install Obsidian.Obsidian
```

### Node.js not found
```
Error: 'node' is not recognized as an internal or external command
```

**Fix:**
1. Close PowerShell/Terminal
2. Reinstall Node.js
3. Restart your terminal

---

## After Setup: Next Steps

Once everything is working, you can:

1. **Write more user stories** in Obsidian
   ```
   Create files in 02-User-Stories/ folder
   Follow the US-001 template
   ```

2. **Ask Claude about your system** via MCP
   ```
   "Show me all deployment notes from my vault"
   "What architecture decisions have we made?"
   "Which user stories are completed?"
   ```

3. **Share with your team**
   ```
   Push docs/ folder to GitHub
   Team can clone and set up same vault
   ```

4. **Add more documentation**
   ```
   API endpoints → 03-API-Endpoints/
   Database schema → 04-Database/
   Components → 05-Components/
   DevOps notes → 06-DevOps/
   ```

---

## File Locations

```
d:\Fun Project\
├── docs\                          ← Your Obsidian Vault
│   ├── mcp-server\               ← MCP Server (Node.js)
│   │   ├── server.js
│   │   └── node_modules\         ← Dependencies (after npm install)
│   ├── 02-User-Stories\
│   │   ├── US-001-UserRegistration.md
│   │   └── US-002-UserAuth.md
│   └── README.md
├── claude_desktop_config.json     ← Claude config
└── OBSIDIAN_SETUP.md             ← Full setup guide (detailed)
```

---

## Questions?

Refer to [OBSIDIAN_SETUP.md](OBSIDIAN_SETUP.md) for detailed explanations of each step.

---

**Status:** Ready to set up!  
**Time Estimate:** 20 minutes  
**Difficulty:** Easy (all pre-configured, just follow the steps)
