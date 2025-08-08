import { createButton } from './components/buttons.js';

// Example usage
const button = createButton('Click me', () => {
    console.log('Button clicked!');
});
document.body.appendChild(button);