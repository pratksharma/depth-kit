# DepthKit - Visual Design Editor

A powerful DOM-only visual design editor built with vanilla JavaScript, featuring a modern design system and Figma-style interface.

## ✨ Design Philosophy

DepthKit combines the elegance of modern design systems with the power of vanilla JavaScript. Built with a professional Zinc color palette and featuring a Figma-style floating dock, it delivers a premium user experience without any framework dependencies.

![DepthKit Preview](assets/preview.png)

## 🎨 Features

### Element Creation

- **Rectangle Tool** - Create draggable, resizable rectangles with default Zinc-900 backgrounds
- **Text Tool** - Create editable text elements with "Sample text" placeholder, black background, and white text
- **Figma-Style Floating Dock** - Bottom-centered dock with smooth animations for quick element creation
- **Keyboard Shortcuts**: Press `R` for rectangles, `T` for text

### Selection & Manipulation

- Single-click to select elements
- Visual selection feedback with Zinc-900 outline and enhanced shadow
- Hover states show subtle border and shadow
- Four corner resize handles (12px → 14px on hover) with rounded corners
- Smooth transitions on all interactions
- Drag to move elements with grab cursor
- Partial off-screen positioning allowed for flexible layouts

### Layers Management

- Visual layer panel with smooth interactions
- Click layers to select elements with primary background highlight
- Move Up/Down buttons with icon indicators
- Selected layers show primary background with white text
- Hover effects with translateX animation
- Z-index based rendering
- Empty state with fade-in animation

### Properties Panel

- Real-time property editing with enhanced UX
- **Dimensions Grid**: Compact X, Y, W, H inputs with uppercase labels
- **Transform**: Rotation with degree indicator, Border radius with px units
- **Appearance**: Dual color picker (visual + hex input) for backgrounds
- **Text Color**: Separate color picker for text elements
- **Content**: Textarea for text editing with smooth transitions
- Organized into logical sections with Instrument Serif headings
- Focus rings and hover states for all inputs
- Monospace font for hex color codes

### Keyboard Controls

- **R** - Add Rectangle
- **T** - Add Text
- **Delete/Backspace** - Remove selected element
- **Arrow Keys** - Move element 5px
- **Shift + Arrow Keys** - Move element 10px (faster)
- All movements respect canvas boundaries

### Toolbar Features

- **Element Counter** - Shows total number of elements
- **Delete Button** - Remove selected element (disabled when nothing selected)
- **Clear All** - Remove all elements with confirmation
- **Zoom Controls** - Zoom in/out with live percentage display
- **Export JSON** - Download complete design data
- **Export HTML** - Generate standalone HTML file

### Persistence & Migration

- Auto-saves to localStorage on every change
- Auto-loads saved design on page refresh
- **Smart Migration**: Automatically updates old designs to new theme colors
- All element properties preserved across sessions

### Visual Enhancements

- **Modern Design System** - Zinc-based monochrome palette
- **Enhanced Typography** - Instrument Serif headings, Inter body
- Smooth transitions (0.15s ease) on all interactive elements
- Focus rings with 3px shadow blur for accessibility
- Enhanced resize handles (12px base, 14px on hover) with rounded corners
- Improved shadows: subtle on hover, elevated on selection
- Empty states with fade-in animations
- Responsive panel design with fixed widths (280px)
- Hover effects: translateX on layers, translateY on dock buttons

## 🎯 Usage

1. Open `index.html` in a modern web browser
2. Use the **floating dock** at the bottom or keyboard shortcuts to add elements:
    - Click **Rectangle** button or press `R`
    - Click **Text** button or press `T`
3. Click elements to select and edit properties in the right panel
4. Drag elements to reposition (grab cursor appears)
5. Use corner handles to resize (cursor changes to resize direction)
6. Double-click text elements to edit content inline
7. Manage layers using the left panel (click to select, use arrows to reorder)
8. Adjust properties in real-time:
    - Position & dimensions in compact grid
    - Rotation and border radius with unit indicators
    - Background and text colors with dual inputs (picker + hex)
9. Export your design:
    - **JSON** - Complete design data for re-import
    - **HTML** - Standalone HTML file with inline styles
10. Your work auto-saves to localStorage automatically

## 🚀 Technologies & Best Practices

### Pure Vanilla Stack

- **HTML5** - Semantic markup with ARIA labels
- **CSS3** - Modern features (CSS Variables, Grid, Flexbox, Animations)
- **Vanilla JavaScript** - No frameworks or libraries
- **Google Fonts** - Inter + Instrument Serif
- **Font Awesome** - Icon system (6.4.0)

### CSS Architecture

- **Design Tokens** - Complete CSS variable system
- **Modern Palette** - Zinc color palette with semantic naming
- **Animations** - Keyframe animations (fadeIn, slideUp)
- **Transitions** - Consistent 0.15s ease timing
- **Accessibility** - Focus rings, ARIA labels, semantic HTML

### JavaScript Patterns

- **State Management** - Centralized State object
- **Event-Driven** - Efficient DOM event delegation
- **RAF Optimization** - requestAnimationFrame for smooth dragging/resizing
- **LocalStorage** - Persistent data with migration logic
- **Separation of Concerns** - Clear modules for rendering, state, and UI

## 📦 File Structure

```
DepthKit/
├── index.html      # Main HTML structure
├── styles.css      # Complete styling
├── app.js          # Application logic
└── README.md       # This file
```

## 🎨 UI/UX Improvements

### Design System

- **Modern Zinc palette** - Professional monochrome color scheme
- **CSS Variables** - Complete design token system for consistency
- **Typography** - Inter for body text, Instrument Serif for headings
- **Focus States** - Ring shadows with 3px blur for accessibility
- **Smooth Animations** - 0.15s ease transitions throughout

### Floating Dock (Figma-style)

- Bottom-centered pill-shaped dock
- Smooth slide-up animation on load
- Enhanced hover states with lift effect (translateY -2px)
- Shadow elevation for depth
- Primary buttons with rounded corners

### Toolbar

- Clean white background with border separator
- Disabled button states with reduced opacity
- Stats display for element count
- Zoom controls with compact design
- Export buttons with icon indicators

### Panels

- Instrument Serif headings for visual hierarchy
- Improved subtitles with muted text color
- Empty states with larger icons (48px) and fade-in animation
- Better visual hierarchy with consistent spacing
- Smooth animations and transitions (0.15s ease)
- Enhanced layer items with primary background when selected

### Canvas

- 800x600 white canvas with Zinc grid pattern
- Fixed positioning without overflow
- Enhanced shadows for depth perception
- Improved element hover states with subtle shadows
- Larger, more interactive resize handles with scale animation

### Properties

- Organized sections with clear visual separation
- Compact dimension grid with uppercase labels
- Dual color input with monospace hex codes
- Focus rings (3px) with lift animation on compact inputs
- Real-time synchronization between all inputs
- Better hover states with border color changes

## 🚀 Future Enhancements

Potential features to add:

- **History System** - Undo/Redo with command pattern
- **Clipboard** - Copy/Paste elements with Ctrl+C/V
- **Multi-select** - Ctrl+Click for multiple selections
- **Alignment Tools** - Left, center, right, top, middle, bottom alignment
- **More Shapes** - Circles, ellipses, triangles, custom SVG paths
- **Typography Controls** - Font family, size, weight, line height
- **Advanced Styling** - Borders, shadows, gradients, opacity
- **Grid System** - Snap-to-grid with customizable spacing
- **Guides & Rulers** - Visual alignment aids
- **Element Grouping** - Group/ungroup for batch operations
- **Templates** - Pre-made design templates
- **Export Options** - PNG, SVG, PDF export
- **Collaboration** - Real-time multiplayer editing
- **Responsive Design** - Mobile and tablet support

## 📝 License

MIT License - This is a demonstration project built with vanilla JavaScript to showcase DOM manipulation, event handling, state management, and modern design system implementation.

## 🙏 Acknowledgments

- **Figma** - UI/UX inspiration for floating dock
- **Google Fonts** - Inter and Instrument Serif typefaces
- **Font Awesome** - Comprehensive icon library
