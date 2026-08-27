const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json()); // Para poder leer JSON en el body

// ⚠️ En producción, esto DEBE venir de tus variables de entorno (.env)
const SECRET_KEY = 'mi_clave_super_secreta_e_indescifrable';

// 1. RUTA PÚBLICA: Login y generación del JWT
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    // Simulamos una consulta a la base de datos
    if (username === 'admin' && password === '1234') {

        // Lo que guardaremos dentro del token (Payload)
        const payload = { userId: 1, role: 'admin' };

        // Firmamos el token. Le damos 1 hora de vida.
        const token = jwt.sign(payload, SECRET_KEY, { expiresIn: '1h' });

        return res.json({
            mensaje: 'Autenticación exitosa',
            token: token
        });
    }

    res.status(401).json({ error: 'Credenciales inválidas' });
});

// 2. MIDDLEWARE: El "guardia de seguridad" para proteger rutas
const verificarToken = (req, res, next) => {
    // Obtenemos la cabecera de autorización
    const authHeader = req.headers['authorization'];

    // Verificamos que exista y tenga el formato "Bearer <token>"
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(403).json({ error: 'Acceso denegado. Token faltante o formato incorrecto.' });
    }

    // Extraemos solo la parte del token
    const token = authHeader.split(' ')[1];

    // Verificamos la firma y la vigencia
    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) {
            return res.status(401).json({ error: 'Token inválido o expirado' });
        }

        // Si es válido, inyectamos los datos del usuario en la petición
        // para que la ruta final pueda usarlos
        req.user = decoded;
        next(); // Permite que la petición continúe hacia la ruta
    });
};

// 3. RUTA PRIVADA: Protegida por el middleware
app.get('/datos-privados', verificarToken, (req, res) => {
    // Solo llegas aquí si pasaste el middleware
    res.json({
        mensaje: 'Bienvenido a la zona VIP de la aplicación',
        datosDelToken: req.user
    });
});

app.listen(3000, () => console.log('Servidor corriendo en el puerto 3000'));