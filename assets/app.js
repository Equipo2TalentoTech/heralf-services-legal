// ========================================
// HerAlf - Formulario de Contacto
// ========================================

const API_URL = 'https://d39y8ef896c2rn.cloudfront.net/formulario';

// ========================================
// Inicialización
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    initSmoothScroll();
    initFormHandler();
    setCurrentYear();
});

// ========================================
// Smooth Scroll
// ========================================
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

// ========================================
// Manejo del Formulario
// ========================================
function initFormHandler() {
    const form = document.getElementById('legalForm');
    if (!form) return;

    // Validación en tiempo real
    const phoneInput = document.getElementById('telefono');
    if (phoneInput) {
        phoneInput.addEventListener('input', formatPhoneNumber);
    }

    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('blur', validateEmailField);
    }

    // Submit del formulario
    form.addEventListener('submit', handleSubmit);
}

// ========================================
// Validación y Formato
// ========================================
function formatPhoneNumber(e) {
    let value = e.target.value.replace(/\D/g, '');
    
    if (value.length > 10) {
        value = value.substring(0, 10);
    }
    
    if (value.length >= 3) {
        value = value.replace(/(\d{3})(\d{0,3})(\d{0,4})/, '($1) $2-$3');
    }
    
    e.target.value = value;
}

function validateEmailField(e) {
    const email = e.target.value;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (email && !emailRegex.test(email)) {
        showFieldError(e.target, 'Correo electrónico inválido');
    } else {
        clearFieldError(e.target);
    }
}

function showFieldError(field, message) {
    clearFieldError(field);
    field.style.borderColor = '#dc3545';
    
    const error = document.createElement('div');
    error.className = 'field-error';
    error.style.color = '#dc3545';
    error.style.fontSize = '0.875rem';
    error.style.marginTop = '5px';
    error.textContent = message;
    
    field.parentNode.appendChild(error);
}

function clearFieldError(field) {
    field.style.borderColor = '';
    const error = field.parentNode.querySelector('.field-error');
    if (error) error.remove();
}

function validateForm(form) {
    let isValid = true;
    
    // Validar campos requeridos
    form.querySelectorAll('[required]').forEach(field => {
        clearFieldError(field);
        
        if (field.type === 'checkbox') {
            if (!field.checked) {
                showFieldError(field, 'Debes aceptar este campo');
                isValid = false;
            }
        } else if (!field.value.trim()) {
            showFieldError(field, 'Este campo es obligatorio');
            isValid = false;
        }
    });

    // Validar email
    const emailField = document.getElementById('email');
    if (emailField && emailField.value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailField.value)) {
            showFieldError(emailField, 'Correo electrónico inválido');
            isValid = false;
        }
    }

    return isValid;
}

// ========================================
// Submit del Formulario
// ========================================
async function handleSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('.btn-submit');
    const messageDiv = document.getElementById('formMessage');
    
    // Validar
    if (!validateForm(form)) {
        return;
    }
    
    // Preparar datos
    const formData = {
        nombre: document.getElementById('nombre').value.trim(),
        email: document.getElementById('email').value.trim(),
        telefono: document.getElementById('telefono').value.trim(),
        servicio: document.getElementById('servicio').value,
        descripcion: document.getElementById('descripcion').value.trim()
    };
    
    // Enviar
    const originalText = submitBtn.textContent;
    
    try {
        // Loading state
        submitBtn.disabled = true;
        submitBtn.classList.add('btn-loading');
        submitBtn.textContent = 'Enviando...';
        messageDiv.innerHTML = '';
        
        // Request
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            // Éxito
            showMessage(
                result.message || '¡Solicitud enviada! Te contactaremos pronto.',
                'success'
            );
            form.reset();
            submitBtn.textContent = '✓ Enviado';
            setTimeout(() => submitBtn.textContent = originalText, 3000);
        } else {
            // Error del servidor
            console.error('Error del servidor:', {
                status: response.status,
                statusText: response.statusText,
                error: result.error
            });
            throw new Error(result.error || 'Error al procesar la solicitud');
        }
        
    } catch (error) {
        console.error('Error:', error);
        showMessage(
            'Error al enviar. Por favor, intenta nuevamente.',
            'error'
        );
        submitBtn.textContent = originalText;
    } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove('btn-loading');
    }
}

// ========================================
// Mensajes
// ========================================
function showMessage(message, type) {
    const messageDiv = document.getElementById('formMessage');
    messageDiv.textContent = message;
    messageDiv.className = `form-message ${type}`;
    messageDiv.style.display = 'block';
    
    messageDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 7000);
}

// ========================================
// Utilidades
// ========================================
function setCurrentYear() {
    const yearElement = document.getElementById('currentYear');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}
