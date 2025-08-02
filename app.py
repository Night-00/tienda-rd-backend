# ====================================================================
# CÓDIGO COMPLETO Y CORREGIDO PARA:  app.py
# ====================================================================

import sqlite3
import os
from flask import Flask, jsonify, render_template, request, session, redirect, url_for

app = Flask(__name__)
app.secret_key = os.urandom(24) 

ADMIN_USER = 'Elisanna'
ADMIN_PASS = '8096573871'

# --- Funciones de Base de Datos ---
def get_db_connection():
    conn = sqlite3.connect('database.db')
    conn.row_factory = sqlite3.Row
    return conn

@app.cli.command('init-db')
def init_db_command():
    connection = sqlite3.connect('database.db')
    with open('schema.sql') as f:
        connection.executescript(f.read())
    connection.commit()
    connection.close()
    print("Base de datos inicializada.")

# --- Rutas para servir las páginas HTML ---
@app.route('/')
def index_page():
    return render_template('index.html')

@app.route('/login')
def login_page():
    return render_template('login.html')

@app.route('/admin')
def admin_page():
    if 'logged_in' not in session:
        return redirect(url_for('login_page'))
    return render_template('Admin.html')

# --- API Endpoints ---

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    if data.get('username') == ADMIN_USER and data.get('password') == ADMIN_PASS:
        session['logged_in'] = True
        return jsonify({'status': 'success'})
    return jsonify({'status': 'error', 'message': 'Credenciales incorrectas'}), 401

@app.route('/api/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'status': 'success'})

@app.route('/api/check_session', methods=['GET'])
def check_session():
    return jsonify({'logged_in': 'logged_in' in session})

@app.route('/api/productos', methods=['GET'])
def get_productos():
    conn = get_db_connection()
    productos = conn.execute('SELECT * FROM productos ORDER BY id DESC').fetchall()
    conn.close()
    return jsonify([dict(row) for row in productos])

@app.route('/api/productos', methods=['POST'])
def add_producto():
    if 'logged_in' not in session:
        return jsonify({'status': 'error', 'message': 'No autorizado'}), 403
    
    # --- MEJORA DE DEPURACIÓN Y ROBUSTEZ ---
    try:
        data = request.get_json()
        
        # Imprime en la terminal lo que recibe del navegador para que podamos verlo
        print("--- Datos recibidos del formulario ---")
        print(data)
        print("------------------------------------")

        # Verificación de campos obligatorios
        required_fields = ['nombre', 'precio', 'categoria', 'imagen']
        if not all(field in data for field in required_fields):
            print(f"Error de validación: Faltan campos requeridos. Recibido: {data.keys()}")
            return jsonify({'status': 'error', 'message': 'Faltan datos requeridos (nombre, precio, categoria o imagen).'}), 400

        conn = get_db_connection()
        # Asegúrate de que tu schema.sql tenga la columna 'talla' si la usas aquí
        conn.execute('INSERT INTO productos (nombre, precio, categoria, subcategoria, talla, imagen) VALUES (?, ?, ?, ?, ?, ?)',
                     (data['nombre'], data['precio'], data['categoria'], data.get('subcategoria'), data.get('talla'), data['imagen']))
        conn.commit()
        conn.close()
        return jsonify({'status': 'success', 'message': 'Producto añadido'})
        
    except Exception as e:
        # Imprime el error exacto en la terminal del servidor para un diagnóstico preciso
        print(f"!!!!!!!!!!!!!! ERROR AL AÑADIR PRODUCTO !!!!!!!!!!!!!!")
        print(e)
        print(f"!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!")
        return jsonify({'status': 'error', 'message': f'Error interno del servidor: {e}'}), 500


@app.route('/api/productos/<int:id>', methods=['DELETE'])
def delete_producto(id):
    if 'logged_in' not in session:
        return jsonify({'status': 'error', 'message': 'No autorizado'}), 403
    conn = get_db_connection()
    conn.execute('DELETE FROM productos WHERE id = ?', (id,))
    conn.commit()
    conn.close()
    return jsonify({'status': 'success', 'message': 'Producto borrado'})

if __name__ == '__main__':
    app.run(debug=True)