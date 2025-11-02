// DOM Elements
const userPromptInput = document.getElementById('userPrompt');
const generateBtn = document.getElementById('generateBtn');
const statusSection = document.getElementById('statusSection');
const planSection = document.getElementById('planSection');
const architectSection = document.getElementById('architectSection');
const filesSection = document.getElementById('filesSection');
const previewSection = document.getElementById('previewSection');
const planOutput = document.getElementById('planOutput');
const architectOutput = document.getElementById('architectOutput');
const filesList = document.getElementById('filesList');
const previewFrame = document.getElementById('previewFrame');
const refreshPreviewBtn = document.getElementById('refreshPreview');
const openNewTabBtn = document.getElementById('openNewTab');

// State
let currentProjectPath = '';
let generatedFiles = [];
let pollingInterval = null;

// API Base URL
const API_BASE = 'http://localhost:5000';

// Event Listeners
generateBtn.addEventListener('click', generateProject);
refreshPreviewBtn.addEventListener('click', refreshPreview);
openNewTabBtn.addEventListener('click', openInNewTab);

// Generate Project
async function generateProject() {
    const prompt = userPromptInput.value.trim();
    
    if (!prompt) {
        alert('Please enter a project description');
        return;
    }

    // Reset UI
    resetUI();
    
    // Show status section
    statusSection.style.display = 'grid';
    
    // Disable button
    generateBtn.disabled = true;
    generateBtn.querySelector('.btn-text').textContent = 'Generating...';
    generateBtn.querySelector('.loader').style.display = 'block';

    try {
        // Start generation
        const response = await fetch(`${API_BASE}/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ prompt })
        });

        if (!response.ok) {
            throw new Error('Failed to start project generation');
        }

        const data = await response.json();
        
        // Start polling for status
        startStatusPolling(data.session_id);

    } catch (error) {
        console.error('Error:', error);
        showError('Failed to generate project. Make sure the backend server is running.');
        resetButton();
    }
}

// Start polling for status updates
function startStatusPolling(sessionId) {
    pollingInterval = setInterval(async () => {
        try {
            const response = await fetch(`${API_BASE}/status/${sessionId}`);
            const data = await response.json();
            
            updateStatus(data);
            
            if (data.status === 'completed' || data.status === 'error') {
                stopPolling();
                if (data.status === 'completed') {
                    await loadGeneratedFiles(data.project_path);
                }
            }
        } catch (error) {
            console.error('Polling error:', error);
        }
    }, 1000); // Poll every second
}

// Stop polling
function stopPolling() {
    if (pollingInterval) {
        clearInterval(pollingInterval);
        pollingInterval = null;
    }
    resetButton();
}

// Update status UI
function updateStatus(data) {
    const plannerStatus = document.getElementById('plannerStatus');
    const architectStatus = document.getElementById('architectStatus');
    const coderStatus = document.getElementById('coderStatus');

    // Update Planner
    if (data.planner) {
        updateStatusItem(plannerStatus, data.planner.status, data.planner.message);
        if (data.planner.status === 'completed' && data.planner.output) {
            showPlan(data.planner.output);
        }
    }

    // Update Architect
    if (data.architect) {
        updateStatusItem(architectStatus, data.architect.status, data.architect.message);
        if (data.architect.status === 'completed' && data.architect.output) {
            showArchitecture(data.architect.output);
        }
    }

    // Update Coder
    if (data.coder) {
        updateStatusItem(coderStatus, data.coder.status, data.coder.message);
    }
}

// Update individual status item
function updateStatusItem(element, status, message) {
    const icon = element.querySelector('.status-icon');
    const text = element.querySelector('p');
    
    // Remove previous classes
    element.classList.remove('active', 'complete', 'error');
    
    if (status === 'active' || status === 'running') {
        element.classList.add('active');
        icon.textContent = '⚙️';
        text.textContent = message || 'Processing...';
    } else if (status === 'completed') {
        element.classList.add('complete');
        icon.textContent = '✅';
        text.textContent = message || 'Completed';
    } else if (status === 'error') {
        element.classList.add('error');
        icon.textContent = '❌';
        text.textContent = message || 'Error occurred';
    } else {
        icon.textContent = '⏳';
        text.textContent = 'Waiting...';
    }
}

// Show plan output
function showPlan(plan) {
    planSection.style.display = 'block';
    planOutput.textContent = typeof plan === 'string' ? plan : JSON.stringify(plan, null, 2);
}

// Show architecture output
function showArchitecture(architecture) {
    architectSection.style.display = 'block';
    architectOutput.textContent = typeof architecture === 'string' ? architecture : JSON.stringify(architecture, null, 2);
}

// Load generated files
async function loadGeneratedFiles(projectPath) {
    currentProjectPath = projectPath;
    
    try {
        const response = await fetch(`${API_BASE}/files/${encodeURIComponent(projectPath)}`);
        const data = await response.json();
        
        if (data.files && data.files.length > 0) {
            generatedFiles = data.files;
            displayFiles(data.files);
            
            // Auto-load preview if index.html exists
            const indexFile = data.files.find(f => f.name.toLowerCase() === 'index.html');
            if (indexFile) {
                loadPreview(indexFile.path);
            }
        }
    } catch (error) {
        console.error('Error loading files:', error);
    }
}

// Display files
function displayFiles(files) {
    filesSection.style.display = 'block';
    filesList.innerHTML = '';
    
    files.forEach(file => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <div class="file-name">📄 ${file.name}</div>
            <div class="file-preview">${file.content.substring(0, 100)}...</div>
            <div class="file-content">${escapeHtml(file.content)}</div>
        `;
        
        fileItem.addEventListener('click', () => {
            fileItem.classList.toggle('expanded');
        });
        
        filesList.appendChild(fileItem);
    });
}

// Load preview
function loadPreview(filePath) {
    previewSection.style.display = 'block';
    
    // For local file preview, we need to use a different approach
    // We'll create a blob URL from the HTML content
    const indexFile = generatedFiles.find(f => f.path === filePath || f.name === 'index.html');
    
    if (indexFile) {
        let htmlContent = indexFile.content;
        
        // Inject other files as inline resources
        generatedFiles.forEach(file => {
            if (file.name.endsWith('.css')) {
                htmlContent = htmlContent.replace(
                    new RegExp(`<link[^>]*href=["']${file.name}["'][^>]*>`, 'gi'),
                    `<style>${file.content}</style>`
                );
            } else if (file.name.endsWith('.js')) {
                htmlContent = htmlContent.replace(
                    new RegExp(`<script[^>]*src=["']${file.name}["'][^>]*></script>`, 'gi'),
                    `<script>${file.content}</script>`
                );
            }
        });
        
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        previewFrame.src = url;
        
        // Clean up old blob URL
        previewFrame.addEventListener('load', () => {
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        });
    }
}

// Refresh preview
function refreshPreview() {
    if (generatedFiles.length > 0) {
        const indexFile = generatedFiles.find(f => f.name.toLowerCase() === 'index.html');
        if (indexFile) {
            loadPreview(indexFile.path);
        }
    }
}

// Open in new tab
function openInNewTab() {
    if (generatedFiles.length > 0) {
        const indexFile = generatedFiles.find(f => f.name.toLowerCase() === 'index.html');
        if (indexFile) {
            const newWindow = window.open();
            let htmlContent = indexFile.content;
            
            // Inject other files
            generatedFiles.forEach(file => {
                if (file.name.endsWith('.css')) {
                    htmlContent = htmlContent.replace(
                        new RegExp(`<link[^>]*href=["']${file.name}["'][^>]*>`, 'gi'),
                        `<style>${file.content}</style>`
                    );
                } else if (file.name.endsWith('.js')) {
                    htmlContent = htmlContent.replace(
                        new RegExp(`<script[^>]*src=["']${file.name}["'][^>]*></script>`, 'gi'),
                        `<script>${file.content}</script>`
                    );
                }
            });
            
            newWindow.document.write(htmlContent);
            newWindow.document.close();
        }
    }
}

// Reset UI
function resetUI() {
    statusSection.style.display = 'none';
    planSection.style.display = 'none';
    architectSection.style.display = 'none';
    filesSection.style.display = 'none';
    previewSection.style.display = 'none';
    
    planOutput.textContent = '';
    architectOutput.textContent = '';
    filesList.innerHTML = '';
    previewFrame.src = '';
    
    generatedFiles = [];
    currentProjectPath = '';
}

// Reset button
function resetButton() {
    generateBtn.disabled = false;
    generateBtn.querySelector('.btn-text').textContent = 'Generate Project';
    generateBtn.querySelector('.loader').style.display = 'none';
}

// Show error
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    
    const inputSection = document.querySelector('.input-section');
    inputSection.appendChild(errorDiv);
    
    setTimeout(() => errorDiv.remove(), 5000);
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
