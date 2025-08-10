import dotenv from "dotenv";
dotenv.config();

export default {
    node_env: 'development',
    port: 5000,
    db_url: 'mongodb+srv://kraiyan109:qfqBDFMqFWqPucpj@classicitdatabases.kazph.mongodb.net/ChairSource?retryWrites=true&w=majority&appName=classicITDatabases',
    // db_url: 'mongodb://classicit_chairsourceuser:yOjI3BASA6@103.240.4.56:27017/classicit_chairsourcedb?replicaSet=rs0&authSource=admin',

    bcrypt_salt_rounds: '10',
    jwt_access_secret: 'mysecretkey',
    //jwt_access_expires_in: '1d',
    email: {
        from: 'kraiyan109@gmail.com',
        user: 'kraiyan109@gmail.com',
        port: 587,
        host: 'smtp.gmail.com',
        pass: 'awcy obyh xkfq kiji',
    },
    baseApiWebLocal: 'http://localhost:3000',
    // baseApiWebLive: 'https://chairsourcebd.com',

    NEXTAUTH_SECRET: 'QQGl+EDJZB+fl075i6NkSLexv2hw8rT0OmPoLMVoTNE='
}

// export default {
//     node_env: process.env.NODE_ENV,
//     port: process.env.PORT,
//     db_url: process.env.DATABASE_URL,
//     bcrypt_salt_rounds: process.env.BCRYPT_SALT_ROUNDS,
//     jwt_access_secret: process.env.JWT_ACCESS_SECRET || 'default_secret',
//     jwt_access_expires_in: process.env.JWT_ACCESS_EXPIRES_IN,
//     email: {
//         from: process.env.EMAIL_FROM,
//         user: process.env.EMAIL_USER,
//         port: process.env.EMAIL_PORT,
//         host: process.env.EMAIL_HOST,
//         pass: process.env.EMAIL_PASS,
//     },
// }