# 🛠️ Coder Buddy - Web UI Guide

## 🚀 Quick Start with Web Interface

### Option 1: One-Click Start (Recommended)
Simply run the startup script:
```powershell
.\start.bat
```

This will:
1. Activate your virtual environment
2. Start the backend server
3. Open the frontend in your browser

### Option 2: Manual Start

1. **Start the Backend Server**:
```powershell
python server.py
```

2. **Open the Frontend**:
   - Navigate to `frontend/index.html` and open it in your browser
   - Or go to: `file:///path/to/coder-buddy/frontend/index.html`

## 🎨 Using the Web Interface

1. **Enter Your Project Idea**
   - Type your project description in the text area
   - Example: "Create a modern todo app with HTML, CSS, and JavaScript"

2. **Click Generate**
   - Watch real-time progress of all three agents:
     - 🧠 **Planner Agent**: Creates project plan
     - 🏗️ **Architect Agent**: Designs architecture
     - 💻 **Coder Agent**: Generates code

3. **View Outputs**
   - See the plan as it's created
   - Review the architecture and tasks
   - Browse all generated files

4. **Live Preview**
   - The generated project automatically loads in the preview pane
   - Click "Refresh" to reload the preview
   - Click "Open in New Tab" to view in a full browser window

## 🔧 Features

✨ **Real-Time Progress Tracking**
- Live status updates for each agent
- Visual indicators showing current progress
- Error handling and display

📊 **Output Visualization**
- Formatted display of plan and architecture
- Expandable file viewer
- Syntax highlighting for code

🚀 **Automatic Preview**
- No manual clicking needed!
- Instantly see your generated project
- Supports HTML, CSS, and JavaScript projects

## 🛠️ Architecture

### Frontend (`frontend/`)
- `index.html` - Main UI
- `styles.css` - Modern, responsive styling
- `script.js` - Real-time updates and preview logic

### Backend (`server.py`)
- Flask REST API
- WebSocket-style polling for real-time updates
- File serving for preview

### Agent System (`agent/`)
- `graph.py` - LangGraph workflow
- `tools.py` - File operations
- `prompts.py` - Agent prompts
- `states.py` - State definitions

## 📡 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/generate` | POST | Start project generation |
| `/status/<session_id>` | GET | Get generation status |
| `/files/<project_path>` | GET | List generated files |
| `/preview/<filename>` | GET | Serve file for preview |
| `/health` | GET | Health check |

## 🎯 Example Projects to Try

1. **Todo App**
   ```
   Create a modern todo list app with HTML, CSS, and JavaScript
   ```

2. **Calculator**
   ```
   Build a colorful calculator web application
   ```

3. **Portfolio**
   ```
   Create a simple personal portfolio website with HTML and CSS
   ```

4. **Timer App**
   ```
   Build a pomodoro timer with start, stop, and reset functionality
   ```

## 🐛 Troubleshooting

### Backend Not Starting
```powershell
# Make sure virtual environment is activated
.\.venv\Scripts\Activate.ps1

# Install dependencies
uv pip install -r pyproject.toml
```

### Frontend Not Connecting
- Check that backend server is running on port 5000
- Look for "Server running on http://localhost:5000" message
- Check browser console for errors

### Preview Not Loading
- Make sure your project includes an `index.html` file
- Check that files are being generated in `generated_project/` folder
- Try clicking the "Refresh" button

### "Import cannot be resolved" Errors
These are just VS Code warnings - if the backend runs, they're fine!
The packages are installed in the virtual environment.

## 🔒 Security Note

The preview system runs in a sandboxed iframe with restricted permissions for safety.

## 💡 Tips

- Use descriptive project prompts for better results
- The more specific you are, the better the output
- Watch the agent status to see progress
- Check the plan and architecture before reviewing code
- Use the file browser to explore all generated files

---

Enjoy building with Coder Buddy! 🚀
