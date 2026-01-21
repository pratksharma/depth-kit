/**
 * DepthKit - A DOM-Only Visual Design Editor
 * Built with Vanilla JavaScript
 */

// ============================================
// STATE MANAGEMENT
// ============================================

const State = {
    elements: [],
    selectedElementId: null,
    nextElementId: 1,
    canvas: null,
    isDragging: false,
    isResizing: false,
    dragStartX: 0,
    dragStartY: 0,
    resizeHandle: null,
    initialBounds: {},
    zoomLevel: 1
};

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    State.canvas = document.getElementById('canvas');
    initializeEventListeners();
    loadFromStorage();
    renderAll();
});

// ============================================
// ELEMENT CREATION
// ============================================

function createRectangle() {
    const element = {
        id: `element-${State.nextElementId++}`,
        type: 'rectangle',
        x: 100,
        y: 100,
        width: 150,
        height: 100,
        rotation: 0,
        borderRadius: 0,
        zIndex: State.elements.length,
        styles: {
            backgroundColor: '#18181b' /* Zinc 900 */
        }
    };

    State.elements.push(element);
    renderElement(element);
    selectElement(element.id);
    saveToStorage();
}

function createText() {
    const element = {
        id: `element-${State.nextElementId++}`,
        type: 'text',
        x: 150,
        y: 150,
        width: 200,
        height: 50,
        rotation: 0,
        borderRadius: 0,
        zIndex: State.elements.length,
        content: 'Sample text',
        styles: {
            backgroundColor: '#18181b', /* Zinc 900 */
            color: '#fafafa' /* Zinc 50 */
        }
    };

    State.elements.push(element);
    renderElement(element);
    selectElement(element.id);
    saveToStorage();
}

// ============================================
// RENDERING
// ============================================

function renderAll() {
    // Clear canvas
    State.canvas.innerHTML = '';

    // Sort elements by z-index
    const sorted = [...State.elements].sort((a, b) => a.zIndex - b.zIndex);

    // Render each element
    sorted.forEach(element => renderElement(element));

    // Update layers panel
    renderLayersPanel();

    // Update properties panel
    updatePropertiesPanel();

    // Update element counter
    updateElementCounter();

    // Update delete button state
    updateDeleteButton();
}

function renderElement(element) {
    // Check if element already exists
    let elementDiv = document.getElementById(element.id);

    if (!elementDiv) {
        // Create new element
        elementDiv = document.createElement('div');
        elementDiv.id = element.id;
        elementDiv.className = `design-element ${element.type}`;
        elementDiv.dataset.elementId = element.id;

        // Add event listeners
        elementDiv.addEventListener('mousedown', handleElementMouseDown);

        // Add double-click for text editing
        if (element.type === 'text') {
            elementDiv.addEventListener('dblclick', handleTextDoubleClick);
        }

        State.canvas.appendChild(elementDiv);
    }

    // Update element styles and position
    elementDiv.style.left = element.x + 'px';
    elementDiv.style.top = element.y + 'px';
    elementDiv.style.width = element.width + 'px';
    elementDiv.style.height = element.height + 'px';
    elementDiv.style.transform = `rotate(${element.rotation}deg)`;
    elementDiv.style.borderRadius = (element.borderRadius || 0) + 'px';
    elementDiv.style.zIndex = element.zIndex;

    // Apply custom styles
    if (element.styles.backgroundColor) {
        elementDiv.style.backgroundColor = element.styles.backgroundColor;
    }
    if (element.styles.color) {
        elementDiv.style.color = element.styles.color;
    }

    // Set content for text elements
    if (element.type === 'text') {
        elementDiv.textContent = element.content || '';
    }

    // Update selection state
    if (element.id === State.selectedElementId) {
        elementDiv.classList.add('selected');
        renderResizeHandles(elementDiv);
    } else {
        elementDiv.classList.remove('selected');
    }
}

function renderResizeHandles(elementDiv) {
    // Remove existing handles
    const existingHandles = elementDiv.querySelectorAll('.resize-handle');
    existingHandles.forEach(handle => handle.remove());

    // Create new handles
    const handles = ['nw', 'ne', 'sw', 'se'];
    handles.forEach(position => {
        const handle = document.createElement('div');
        handle.className = `resize-handle ${position}`;
        handle.dataset.position = position;
        handle.addEventListener('mousedown', handleResizeMouseDown);
        elementDiv.appendChild(handle);
    });
}

function renderLayersPanel() {
    const layersList = document.getElementById('layersList');
    const emptyState = document.getElementById('layersEmpty');

    // Clear existing layers safely
    const children = Array.from(layersList.children);
    for (const child of children) {
        if (child.id !== 'layersEmpty') {
            child.remove();
        }
    }

    // Show/hide empty state
    if (State.elements.length === 0) {
        if (emptyState) emptyState.style.display = 'flex';
        return;
    }

    if (emptyState) emptyState.style.display = 'none';

    // Sort by z-index (highest first)
    const sorted = [...State.elements].sort((a, b) => b.zIndex - a.zIndex);

    sorted.forEach(element => {
        const layerItem = document.createElement('div');
        layerItem.className = 'layer-item';
        layerItem.dataset.elementId = element.id;

        if (element.id === State.selectedElementId) {
            layerItem.classList.add('selected');
        }

        layerItem.innerHTML = `
            <div class="layer-info">
                <div class="layer-name">${element.type === 'text' ? (element.content || 'Text') : 'Rectangle'}</div>
                <div class="layer-type">${element.type}</div>
            </div>
            <div class="layer-controls">
                <button class="layer-btn move-up" title="Move Up"><i class="fa-solid fa-chevron-up"></i></button>
                <button class="layer-btn move-down" title="Move Down"><i class="fa-solid fa-chevron-down"></i></button>
            </div>
        `;

        // Layer selection
        layerItem.addEventListener('click', (e) => {
            if (!e.target.closest('.layer-btn')) {
                selectElement(element.id);
            }
        });

        // Move up/down buttons
        const moveUpBtn = layerItem.querySelector('.move-up');
        const moveDownBtn = layerItem.querySelector('.move-down');

        moveUpBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            moveLayerUp(element.id);
        });

        moveDownBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            moveLayerDown(element.id);
        });

        layersList.appendChild(layerItem);
    });
}

// ============================================
// SELECTION SYSTEM
// ============================================

function selectElement(elementId) {
    State.selectedElementId = elementId;
    renderAll();
}

function deselectElement() {
    State.selectedElementId = null;
    renderAll();
}

function getSelectedElement() {
    return State.elements.find(el => el.id === State.selectedElementId);
}

// ============================================
// UI UPDATES
// ============================================

function updateElementCounter() {
    const counter = document.getElementById('elementCount');
    if (counter) {
        counter.textContent = State.elements.length;
    }
}

function updateDeleteButton() {
    const deleteBtn = document.getElementById('deleteBtn');
    if (deleteBtn) {
        deleteBtn.disabled = !State.selectedElementId;
    }
}

function updateZoomDisplay() {
    const zoomLevel = document.getElementById('zoomLevel');
    if (zoomLevel) {
        zoomLevel.textContent = Math.round(State.zoomLevel * 100) + '%';
    }

    // Apply zoom to canvas
    if (State.canvas) {
        State.canvas.style.transform = `scale(${State.zoomLevel})`;
    }
}

// ============================================
// DRAG AND DROP
// ============================================

function handleElementMouseDown(e) {
    // Prevent default for text elements to avoid text selection
    if (e.target.classList.contains('resize-handle')) {
        return;
    }

    e.stopPropagation();

    const elementId = e.currentTarget.dataset.elementId;
    selectElement(elementId);

    State.isDragging = true;
    State.dragStartX = e.clientX;
    State.dragStartY = e.clientY;

    const element = getSelectedElement();
    State.initialBounds = {
        x: element.x,
        y: element.y
    };

    document.addEventListener('mousemove', handleDragMove);
    document.addEventListener('mouseup', handleDragEnd);
}

let dragRafId = null;

function handleDragMove(e) {
    if (!State.isDragging || !State.selectedElementId) return;

    const element = getSelectedElement();
    if (!element) return;

    // Calculate new position immediately for responsiveness
    // Adjust logic for zoom level
    const deltaX = (e.clientX - State.dragStartX) / State.zoomLevel;
    const deltaY = (e.clientY - State.dragStartY) / State.zoomLevel;

    let newX = State.initialBounds.x + deltaX;
    let newY = State.initialBounds.y + deltaY;

    // Remove strict max width/height constraints as requested
    // Only keeping non-negative constraint if desired, or removing entirely. 
    // Usually keeping them on-screen (>=0) is good, but user said "Elements are not moving... remove max height or width thing"
    // The "not moving" might be due to the constraints failing. 
    // I will allow full freedom but keep a soft limit of 0 maybe? 
    // User requested "remove max height or width thing", implying the upper bound.

    // newX = Math.max(0, Math.min(newX, canvasRect.width - element.width));
    newX = Math.max(-element.width + 20, newX); // Allow partial off-screen
    newY = Math.max(-element.height + 20, newY);

    element.x = newX;
    element.y = newY;

    // Use requestAnimationFrame for rendering to prevent choppiness
    if (!dragRafId) {
        dragRafId = requestAnimationFrame(() => {
            renderElement(element);
            updatePropertiesPanel();
            dragRafId = null;
        });
    }
}

function handleDragEnd() {
    if (State.isDragging) {
        State.isDragging = false;
        if (dragRafId) {
            cancelAnimationFrame(dragRafId);
            dragRafId = null;
        }
        renderElement(getSelectedElement()); // Final render
        updatePropertiesPanel();
        saveToStorage();
    }

    document.removeEventListener('mousemove', handleDragMove);
    document.removeEventListener('mouseup', handleDragEnd);
}

// ============================================
// RESIZE FUNCTIONALITY
// ============================================

function handleResizeMouseDown(e) {
    e.stopPropagation();

    State.isResizing = true;
    State.resizeHandle = e.target.dataset.position;
    State.dragStartX = e.clientX;
    State.dragStartY = e.clientY;

    const element = getSelectedElement();
    State.initialBounds = {
        x: element.x,
        y: element.y,
        width: element.width,
        height: element.height
    };

    document.addEventListener('mousemove', handleResizeMove);
    document.addEventListener('mouseup', handleResizeEnd);
}

let resizeRafId = null;

function handleResizeMove(e) {
    if (!State.isResizing || !State.selectedElementId) return;

    const element = getSelectedElement();
    if (!element) return;

    const deltaX = (e.clientX - State.dragStartX) / State.zoomLevel;
    const deltaY = (e.clientY - State.dragStartY) / State.zoomLevel;

    const minSize = 20;

    // Removing canvas bounds constraints for resizing
    switch (State.resizeHandle) {
        case 'se': // Bottom-right
            element.width = Math.max(minSize, State.initialBounds.width + deltaX);
            element.height = Math.max(minSize, State.initialBounds.height + deltaY);
            break;

        case 'sw': // Bottom-left
            const newWidthSW = Math.max(minSize, State.initialBounds.width - deltaX);
            const newXSW = State.initialBounds.x + State.initialBounds.width - newWidthSW;
            if (newWidthSW >= minSize) {
                element.width = newWidthSW;
                element.x = newXSW;
            }
            element.height = Math.max(minSize, State.initialBounds.height + deltaY);
            break;

        case 'ne': // Top-right
            element.width = Math.max(minSize, State.initialBounds.width + deltaX);
            const newHeightNE = Math.max(minSize, State.initialBounds.height - deltaY);
            const newYNE = State.initialBounds.y + State.initialBounds.height - newHeightNE;
            if (newHeightNE >= minSize) {
                element.height = newHeightNE;
                element.y = newYNE;
            }
            break;

        case 'nw': // Top-left
            const newWidthNW = Math.max(minSize, State.initialBounds.width - deltaX);
            const newXNW = State.initialBounds.x + State.initialBounds.width - newWidthNW;
            if (newWidthNW >= minSize) {
                element.width = newWidthNW;
                element.x = newXNW;
            }
            const newHeightNW = Math.max(minSize, State.initialBounds.height - deltaY);
            const newYNW = State.initialBounds.y + State.initialBounds.height - newHeightNW;
            if (newHeightNW >= minSize) {
                element.height = newHeightNW;
                element.y = newYNW;
            }
            break;
    }

    if (!resizeRafId) {
        resizeRafId = requestAnimationFrame(() => {
            renderElement(element);
            updatePropertiesPanel();
            resizeRafId = null;
        });
    }
}

function handleResizeEnd() {
    if (State.isResizing) {
        State.isResizing = false;
        if (resizeRafId) {
            cancelAnimationFrame(resizeRafId);
            resizeRafId = null;
        }
        renderElement(getSelectedElement()); // Final render
        updatePropertiesPanel();
        saveToStorage();
    }

    document.removeEventListener('mousemove', handleResizeMove);
    document.removeEventListener('mouseup', handleResizeEnd);
}

// ============================================
// LAYER MANAGEMENT
// ============================================

function moveLayerUp(elementId) {
    const element = State.elements.find(el => el.id === elementId);
    if (!element) return;

    // Find element with next higher z-index
    const higher = State.elements.filter(el => el.zIndex > element.zIndex)
        .sort((a, b) => a.zIndex - b.zIndex)[0];

    if (higher) {
        const temp = element.zIndex;
        element.zIndex = higher.zIndex;
        higher.zIndex = temp;
        renderAll();
        saveToStorage();
    }
}

function moveLayerDown(elementId) {
    const element = State.elements.find(el => el.id === elementId);
    if (!element) return;

    // Find element with next lower z-index
    const lower = State.elements.filter(el => el.zIndex < element.zIndex)
        .sort((a, b) => b.zIndex - a.zIndex)[0];

    if (lower) {
        const temp = element.zIndex;
        element.zIndex = lower.zIndex;
        lower.zIndex = temp;
        renderAll();
        saveToStorage();
    }
}

// ============================================
// PROPERTIES PANEL
// ============================================

function updatePropertiesPanel() {
    const element = getSelectedElement();
    const noSelection = document.querySelector('.no-selection');
    const propertiesForm = document.getElementById('propertiesForm');
    const textContentGroup = document.getElementById('textContentGroup');
    const textColorGroup = document.getElementById('textColorGroup');

    if (!element) {
        noSelection.style.display = 'flex';
        propertiesForm.style.display = 'none';
        return;
    }

    noSelection.style.display = 'none';
    propertiesForm.style.display = 'flex';

    // Update input values
    document.getElementById('propX').value = Math.round(element.x);
    document.getElementById('propY').value = Math.round(element.y);
    document.getElementById('propWidth').value = Math.round(element.width);
    document.getElementById('propHeight').value = Math.round(element.height);
    document.getElementById('propRotation').value = element.rotation;
    document.getElementById('propBorderRadius').value = element.borderRadius || 0;

    const bgColor = element.styles.backgroundColor || '#18181b';
    document.getElementById('propBgColor').value = bgColor;

    const colorText = document.getElementById('propBgColorText');
    if (colorText) {
        colorText.value = bgColor;
    }

    // Show/hide text content field and text color
    if (element.type === 'text') {
        textContentGroup.style.display = 'flex';
        if (textColorGroup) textColorGroup.style.display = 'flex';

        document.getElementById('propTextContent').value = element.content || '';

        const textColor = element.styles.color || '#fafafa';
        const propTextColor = document.getElementById('propTextColor');
        const propTextColorText = document.getElementById('propTextColorText');

        if (propTextColor) propTextColor.value = textColor;
        if (propTextColorText) propTextColorText.value = textColor;
    } else {
        textContentGroup.style.display = 'none';
        if (textColorGroup) textColorGroup.style.display = 'none';
    }
}

function handlePropertyChange(property, value) {
    const element = getSelectedElement();
    if (!element) return;

    switch (property) {
        case 'x':
        case 'y':
        case 'width':
        case 'height':
        case 'rotation':
        case 'borderRadius':
            element[property] = parseFloat(value) || 0;
            break;

        case 'backgroundColor':
            element.styles.backgroundColor = value;
            // Sync color text input
            const colorText = document.getElementById('propBgColorText');
            if (colorText) {
                colorText.value = value;
            }
            break;

        case 'textColor':
            element.styles.color = value;
            const textColorText = document.getElementById('propTextColorText');
            if (textColorText) {
                textColorText.value = value;
            }
            break;

        case 'textContent':
            element.content = value;
            break;
    }

    renderElement(element);
    renderLayersPanel();
    saveToStorage();
}

// ============================================
// TEXT EDITING
// ============================================

function handleTextDoubleClick(e) {
    e.stopPropagation();
    const elementId = e.currentTarget.dataset.elementId;
    const element = State.elements.find(el => el.id === elementId);
    if (!element || element.type !== 'text') return;

    const elementDiv = e.currentTarget;
    const currentText = element.content || '';

    // Create input field
    const input = document.createElement('textarea');
    input.value = currentText;
    input.style.width = '100%';
    input.style.height = '100%';
    input.style.border = 'none';
    input.style.outline = '2px solid #18181b'; /* Primary color */
    input.style.background = 'transparent';
    input.style.padding = '8px';
    input.style.fontSize = '16px';
    input.style.fontFamily = 'inherit';
    input.style.resize = 'none';
    input.style.whiteSpace = 'pre-wrap';
    input.style.overflow = 'hidden';
    input.style.color = element.styles.color || '#fafafa';

    elementDiv.textContent = '';
    elementDiv.appendChild(input);
    input.focus();
    input.select();

    const finishEditing = () => {
        element.content = input.value;
        elementDiv.removeChild(input);
        renderElement(element);
        renderLayersPanel();
        saveToStorage();
    };

    input.addEventListener('blur', finishEditing);
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            finishEditing();
        }
    });
}

// ============================================
// KEYBOARD INTERACTIONS
// ============================================

function handleKeyDown(e) {
    // Don't process keyboard shortcuts when typing in inputs
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
    }

    // Keyboard shortcuts for creating elements
    if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        createRectangle();
        return;
    }

    if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        createText();
        return;
    }

    // Only process remaining keys if we have a selected element
    if (!State.selectedElementId) return;

    const element = getSelectedElement();
    if (!element) return;

    // Prevent default for arrow keys and delete
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Delete'].includes(e.key)) {
        e.preventDefault();
    }

    const step = e.shiftKey ? 10 : 5;
    const canvasRect = State.canvas.getBoundingClientRect();

    switch (e.key) {
        case 'Delete':
        case 'Backspace':
            deleteElement(element.id);
            break;

        case 'ArrowUp':
            element.y = Math.max(0, element.y - step);
            renderElement(element);
            updatePropertiesPanel();
            saveToStorage();
            break;

        case 'ArrowDown':
            element.y = Math.min(canvasRect.height - element.height, element.y + step);
            renderElement(element);
            updatePropertiesPanel();
            saveToStorage();
            break;

        case 'ArrowLeft':
            element.x = Math.max(0, element.x - step);
            renderElement(element);
            updatePropertiesPanel();
            saveToStorage();
            break;

        case 'ArrowRight':
            element.x = Math.min(canvasRect.width - element.width, element.x + step);
            renderElement(element);
            updatePropertiesPanel();
            saveToStorage();
            break;
    }
}

function deleteElement(elementId) {
    State.elements = State.elements.filter(el => el.id !== elementId);

    if (State.selectedElementId === elementId) {
        deselectElement();
    }

    renderAll();
    saveToStorage();
}

function deleteSelectedElement() {
    if (State.selectedElementId) {
        deleteElement(State.selectedElementId);
    }
}

function clearAllElements() {
    if (State.elements.length === 0) return;

    const confirmed = confirm(`Delete all ${State.elements.length} element(s)? This cannot be undone.`);

    if (confirmed) {
        State.elements = [];
        deselectElement();
        renderAll();
        saveToStorage();
    }
}

// ============================================
// ZOOM CONTROLS
// ============================================

function zoomIn() {
    State.zoomLevel = Math.min(State.zoomLevel + 0.1, 2);
    updateZoomDisplay();
}

function zoomOut() {
    State.zoomLevel = Math.max(State.zoomLevel - 0.1, 0.5);
    updateZoomDisplay();
}

function zoomReset() {
    State.zoomLevel = 1;
    updateZoomDisplay();
}

// ============================================
// PERSISTENCE
// ============================================

function saveToStorage() {
    const data = {
        elements: State.elements,
        nextElementId: State.nextElementId
    };
    localStorage.setItem('depthkit-design', JSON.stringify(data));
}

function loadFromStorage() {
    const saved = localStorage.getItem('depthkit-design');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            State.elements = data.elements || [];
            State.nextElementId = data.nextElementId || 1;

            // Migration: Update old defaults to new Shadcn theme
            State.elements.forEach(el => {
                if (el.type === 'rectangle' && el.styles.backgroundColor === '#6366f1') {
                    el.styles.backgroundColor = '#18181b';
                }
                if (el.type === 'text') {
                    if (el.styles.color === '#1e293b') {
                        el.styles.color = '#fafafa';
                    }
                    if (!el.styles.backgroundColor || el.styles.backgroundColor === 'transparent') {
                        if (el.content === 'Double click to edit') {
                            el.content = 'Sample text';
                            el.styles.backgroundColor = '#18181b';
                        }
                    }
                }
            });

        } catch (e) {
            console.error('Failed to load saved design:', e);
        }
    }
}

// ============================================
// EXPORT FUNCTIONALITY
// ============================================

function exportJSON() {
    const data = {
        version: '1.0',
        elements: State.elements
    };

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `depthkit-design-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function exportHTML() {
    let html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DepthKit Export</title>
    <style>
        body {
            margin: 0;
            padding: 20px;
            background: #f5f5f5;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
        }
        .canvas {
            width: 1200px;
            height: 800px;
            background: white;
            position: relative;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }
        .element {
            position: absolute;
        }
    </style>
</head>
<body>
    <div class="canvas">
`;

    // Sort by z-index
    const sorted = [...State.elements].sort((a, b) => a.zIndex - b.zIndex);

    sorted.forEach(element => {
        const styles = [
            `left: ${element.x}px`,
            `top: ${element.y}px`,
            `width: ${element.width}px`,
            `height: ${element.height}px`,
            `transform: rotate(${element.rotation}deg)`,
            `border-radius: ${element.borderRadius || 0}px`,
            `z-index: ${element.zIndex}`,
            `background-color: ${element.styles.backgroundColor || 'transparent'}`
        ];

        if (element.type === 'text') {
            styles.push(`color: ${element.styles.color || '#2c3e50'}`);
            styles.push('display: flex');
            styles.push('align-items: center');
            styles.push('justify-content: center');
            styles.push('padding: 8px');
            styles.push('font-size: 16px');
        }

        const content = element.type === 'text' ? (element.content || '') : '';
        html += `        <div class="element" style="${styles.join('; ')}">${content}</div>\n`;
    });

    html += `    </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `depthkit-export-${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ============================================
// EVENT LISTENERS
// ============================================

function initializeEventListeners() {
    // Toolbar buttons
    document.getElementById('addRectBtn').addEventListener('click', createRectangle);
    document.getElementById('addTextBtn').addEventListener('click', createText);
    document.getElementById('exportJsonBtn').addEventListener('click', exportJSON);
    document.getElementById('exportHtmlBtn').addEventListener('click', exportHTML);
    document.getElementById('deleteBtn').addEventListener('click', deleteSelectedElement);
    document.getElementById('clearAllBtn').addEventListener('click', clearAllElements);

    // Zoom controls
    document.getElementById('zoomInBtn').addEventListener('click', zoomIn);
    document.getElementById('zoomOutBtn').addEventListener('click', zoomOut);
    document.getElementById('zoomResetBtn').addEventListener('click', zoomReset);

    // Canvas click (deselect)
    State.canvas.addEventListener('mousedown', (e) => {
        if (e.target === State.canvas) {
            deselectElement();
        }
    });

    // Keyboard events
    document.addEventListener('keydown', handleKeyDown);

    // Properties panel inputs
    document.getElementById('propX').addEventListener('input', (e) => {
        handlePropertyChange('x', e.target.value);
    });

    document.getElementById('propY').addEventListener('input', (e) => {
        handlePropertyChange('y', e.target.value);
    });

    document.getElementById('propWidth').addEventListener('input', (e) => {
        handlePropertyChange('width', e.target.value);
    });

    document.getElementById('propHeight').addEventListener('input', (e) => {
        handlePropertyChange('height', e.target.value);
    });

    document.getElementById('propRotation').addEventListener('input', (e) => {
        handlePropertyChange('rotation', e.target.value);
    });

    document.getElementById('propBorderRadius').addEventListener('input', (e) => {
        handlePropertyChange('borderRadius', e.target.value);
    });

    document.getElementById('propBgColor').addEventListener('input', (e) => {
        handlePropertyChange('backgroundColor', e.target.value);
    });

    // Color text input sync
    const colorText = document.getElementById('propBgColorText');
    if (colorText) {
        colorText.addEventListener('input', (e) => {
            const value = e.target.value;
            if (/^#[0-9A-F]{6}$/i.test(value)) {
                handlePropertyChange('backgroundColor', value);
            }
        });
    }

    // Text Color Input
    const propTextColor = document.getElementById('propTextColor');
    if (propTextColor) {
        propTextColor.addEventListener('input', (e) => {
            handlePropertyChange('textColor', e.target.value);
        });
    }

    const propTextColorText = document.getElementById('propTextColorText');
    if (propTextColorText) {
        propTextColorText.addEventListener('input', (e) => {
            const value = e.target.value;
            if (/^#[0-9A-F]{6}$/i.test(value)) {
                handlePropertyChange('textColor', value);
            }
        });
    }

    document.getElementById('propTextContent').addEventListener('input', (e) => {
        handlePropertyChange('textContent', e.target.value);
    });
}
