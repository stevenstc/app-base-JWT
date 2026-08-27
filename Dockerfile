# 1. Usar una imagen base oficial de Node.js (versión ligera)
FROM node:24-alpine

# 2. Establecer el directorio de trabajo dentro del contenedor
WORKDIR /usr/src/app

# 3. Copiar primero solo los archivos de dependencias
# Esto ayuda a que Docker use la caché y construya más rápido si el código cambia pero las dependencias no
COPY package*.json ./

# 4. Instalar las dependencias en el contenedor
RUN npm install

# 5. Copiar el resto del código de la aplicación
COPY . .

# 6. Exponer el puerto que usa nuestra app (el 3000 en el ejemplo anterior)
EXPOSE 3000

# 7. Comando para iniciar la aplicación
# (Asumiendo que tu archivo principal se llama index.js)
CMD ["node", "index.js"]