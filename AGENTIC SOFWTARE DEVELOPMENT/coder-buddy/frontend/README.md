# Coder Buddy Frontend

Beautiful web interface for the Coder Buddy AI Project Generator.

## Features

- 🎨 Modern, responsive UI
- 📊 Real-time progress tracking for Planner, Architect, and Coder agents
- 📝 Live display of plan and architecture outputs
- 📁 File explorer with syntax highlighting
- 🚀 Automatic live preview of generated projects
- 🔄 Refresh and open in new tab functionality

## How to Use

1. **Start the Backend Server** (from the main coder-buddy directory):
   ```bash
   python server.py
   ```

2. **Open the Frontend**:
   - Simply open `frontend/index.html` in your browser
   - Or use the provided startup script

3. **Generate a Project**:
   - Enter your project description (e.g., "Create a modern todo app with HTML, CSS, and JavaScript")
   - Click "Generate Project"
   - Watch the progress in real-time
   - See the live preview automatically load when complete

## Architecture

- **Frontend**: Pure HTML, CSS, and JavaScript (no framework needed)
- **Backend**: Flask REST API server
- **Communication**: RESTful endpoints with polling for real-time updates

## API Endpoints

- `POST /generate` - Start project generation
- `GET /status/<session_id>` - Get generation status
- `GET /files/<project_path>` - Get generated files
- `GET /preview/<filename>` - Serve file for preview
- `GET /health` - Health check

## Preview System

The preview system automatically:
1. Detects when `index.html` is generated
2. Injects CSS and JavaScript files inline
3. Displays the result in an iframe
4. Provides refresh and open-in-new-tab options
