from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import threading
import uuid
import json
import os
import pathlib
from datetime import datetime

from agent.graph import agent
from agent.tools import PROJECT_ROOT, init_project_root

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# Store session data
sessions = {}

class SessionData:
    def __init__(self, session_id, prompt):
        self.session_id = session_id
        self.prompt = prompt
        self.status = 'starting'
        self.planner = {'status': 'pending', 'message': 'Waiting...', 'output': None}
        self.architect = {'status': 'pending', 'message': 'Waiting...', 'output': None}
        self.coder = {'status': 'pending', 'message': 'Waiting...', 'output': None}
        self.error = None
        self.project_path = None
        self.created_at = datetime.now()

def run_agent(session_id, prompt):
    """Run the agent in a separate thread"""
    session = sessions[session_id]
    
    try:
        # Initialize project root
        init_project_root()
        session.project_path = str(PROJECT_ROOT)
        
        # Custom callback to track progress
        def update_planner():
            session.planner = {
                'status': 'active',
                'message': 'Creating project plan...',
                'output': None
            }
        
        def update_architect():
            session.planner = {
                'status': 'completed',
                'message': 'Plan created successfully',
                'output': None
            }
            session.architect = {
                'status': 'active',
                'message': 'Designing architecture...',
                'output': None
            }
        
        def update_coder():
            session.architect = {
                'status': 'completed',
                'message': 'Architecture designed',
                'output': None
            }
            session.coder = {
                'status': 'active',
                'message': 'Generating code...',
                'output': None
            }
        
        # Update status to show planner is working
        update_planner()
        
        # Run the agent
        result = agent.invoke(
            {"user_prompt": prompt},
            {"recursion_limit": 100}
        )
        
        # Extract outputs from result
        if 'plan' in result:
            session.planner['output'] = result['plan'].model_dump() if hasattr(result['plan'], 'model_dump') else str(result['plan'])
            session.planner['status'] = 'completed'
        
        if 'task_plan' in result:
            session.architect['output'] = result['task_plan'].model_dump() if hasattr(result['task_plan'], 'model_dump') else str(result['task_plan'])
            session.architect['status'] = 'completed'
        
        # Mark coder as complete
        session.coder['status'] = 'completed'
        session.coder['message'] = 'Code generation completed'
        
        session.status = 'completed'
        
    except Exception as e:
        session.status = 'error'
        session.error = str(e)
        session.planner['status'] = 'error'
        session.architect['status'] = 'error'
        session.coder['status'] = 'error'
        session.coder['message'] = f'Error: {str(e)}'

@app.route('/generate', methods=['POST'])
def generate():
    """Start project generation"""
    data = request.json
    prompt = data.get('prompt', '')
    
    if not prompt:
        return jsonify({'error': 'Prompt is required'}), 400
    
    # Create session
    session_id = str(uuid.uuid4())
    session = SessionData(session_id, prompt)
    sessions[session_id] = session
    
    # Start agent in background thread
    thread = threading.Thread(target=run_agent, args=(session_id, prompt))
    thread.daemon = True
    thread.start()
    
    return jsonify({
        'session_id': session_id,
        'message': 'Generation started'
    })

@app.route('/status/<session_id>', methods=['GET'])
def get_status(session_id):
    """Get status of project generation"""
    session = sessions.get(session_id)
    
    if not session:
        return jsonify({'error': 'Session not found'}), 404
    
    return jsonify({
        'status': session.status,
        'planner': session.planner,
        'architect': session.architect,
        'coder': session.coder,
        'error': session.error,
        'project_path': session.project_path
    })

@app.route('/files/<path:project_path>', methods=['GET'])
def get_files(project_path):
    """Get list of generated files"""
    try:
        # Use the PROJECT_ROOT directory
        project_dir = PROJECT_ROOT
        
        if not project_dir.exists():
            return jsonify({'files': []})
        
        files = []
        for file_path in project_dir.rglob('*'):
            if file_path.is_file():
                try:
                    with open(file_path, 'r', encoding='utf-8') as f:
                        content = f.read()
                    
                    files.append({
                        'name': file_path.name,
                        'path': str(file_path.relative_to(project_dir)),
                        'content': content
                    })
                except Exception as e:
                    print(f"Error reading file {file_path}: {e}")
        
        return jsonify({'files': files})
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/preview/<path:filename>', methods=['GET'])
def preview_file(filename):
    """Serve generated files for preview"""
    try:
        return send_from_directory(PROJECT_ROOT, filename)
    except Exception as e:
        return jsonify({'error': str(e)}), 404

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'ok'})

if __name__ == '__main__':
    print("🚀 Starting Coder Buddy Backend Server...")
    print("📡 Server running on http://localhost:5000")
    print("🌐 Open frontend at: frontend/index.html")
    app.run(host='0.0.0.0', port=5000, debug=True, threaded=True)
