"""
Función Lambda para HerAlf - fx_formulario_heralf
Python 3.12
Almacena los datos del formulario en DynamoDB (tabla: heralf)

COMPATIBLE CON:
- API Gateway REST API (v1)
- API Gateway HTTP API (v2) ✅ RECOMENDADO
"""

import json
import boto3
import os
from datetime import datetime
from decimal import Decimal
import uuid

# Inicializar cliente de DynamoDB
dynamodb = boto3.resource('dynamodb')
table_name = os.environ.get('TABLE_NAME', 'heralf')
table = dynamodb.Table(table_name)

def lambda_handler(event, context):
    
    # Headers CORS
    cors_headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    }
    
    try:
        # Obtener método HTTP (compatible con REST API y HTTP API)
        http_method = get_http_method(event)
        
        # Manejar preflight request (OPTIONS)
        if http_method == 'OPTIONS':
            return {
                'statusCode': 200,
                'headers': cors_headers,
                'body': json.dumps({'message': 'OK'})
            }
        
        # Verificar método HTTP
        if http_method != 'POST':
            return create_response(405, {
                'error': f'Método no permitido. Use POST. (Recibido: {http_method})'
            }, cors_headers)
        
        # Parsear el body del request
        body = parse_body(event)
        
        # Validar datos requeridos
        validation_error = validate_form_data(body)
        if validation_error:
            return create_response(400, {
                'error': validation_error
            }, cors_headers)
        
        # Preparar item para DynamoDB
        item = prepare_dynamodb_item(body)
        
        # Guardar en DynamoDB
        save_to_dynamodb(item)
        
        # Respuesta exitosa
        return create_response(200, {
            'message': '¡Solicitud recibida con éxito! Te contactaremos pronto.',
            'id': item['id']
        }, cors_headers)
        
    except Exception as e:
        print(f"Error inesperado: {str(e)}")
        return create_response(500, {
            'error': 'Error interno del servidor. Por favor, intenta nuevamente.'
        }, cors_headers)


def parse_body(event):

    try:
        if isinstance(event.get('body'), str):
            return json.loads(event['body'])
        return event.get('body', {})
    except json.JSONDecodeError:
        raise ValueError("Body inválido: no es un JSON válido")


def get_http_method(event):
    """
    Obtiene el método HTTP del evento.
    Compatible con REST API (v1) y HTTP API (v2).
    """
    # REST API v1: event['httpMethod']
    if 'httpMethod' in event:
        return event['httpMethod']
    
    # HTTP API v2: event['requestContext']['http']['method']
    if 'requestContext' in event and 'http' in event['requestContext']:
        return event['requestContext']['http']['method']
    
    # Si no encontramos el método, retornar None
    return None


def validate_form_data(data):

    required_fields = ['nombre', 'email', 'telefono', 'servicio', 'descripcion']
    
    # Verificar campos requeridos
    for field in required_fields:
        if not data.get(field) or not str(data.get(field)).strip():
            return f'El campo "{field}" es obligatorio'
    
    # Validar email
    email = data.get('email', '').strip()
    if '@' not in email or '.' not in email.split('@')[-1]:
        return 'El correo electrónico no es válido'
    
    # Validar longitud de campos
    if len(data.get('nombre', '')) < 3:
        return 'El nombre debe tener al menos 3 caracteres'
    
    if len(data.get('descripcion', '')) < 10:
        return 'La descripción debe tener al menos 10 caracteres'
    
    return None


def prepare_dynamodb_item(data):

    timestamp = datetime.now()
    
    item = {
        'id': str(uuid.uuid4()),  # ID único
        'nombre': data['nombre'].strip(),
        'email': data['email'].strip().lower(),
        'telefono': data['telefono'].strip(),
        'servicio': data['servicio'].strip(),
        'descripcion': data['descripcion'].strip(),
        'fecha': timestamp.isoformat()
    }
    
    return item


def save_to_dynamodb(item):

    try:
        table.put_item(Item=item)
        print(f"Item guardado exitosamente: {item['id']}")
    except Exception as e:
        print(f"Error al guardar en DynamoDB: {str(e)}")
        raise Exception("Error al guardar en la base de datos")


def create_response(status_code, body, headers):

    return {
        'statusCode': status_code,
        'headers': headers,
        'body': json.dumps(body, ensure_ascii=False)
    }
