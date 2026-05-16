import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import { User } from "../models/User";
import { encryptToken } from "../scripts/crypto";

const client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET, // Секрет обязателен для обмена кода!
  "postmessage", // Это стандартное значение, если ты используешь @react-oauth/google
);

export const authGoogle = async (code: string) => {
  // Обмениваем 'code' на токены (AccessToken и RefreshToken)
  const { tokens } = await client.getToken(code);
  const { access_token, refresh_token, id_token } = tokens;

  // Верифицируем idToken для получения данных профиля
  const ticket = await client.verifyIdToken({
    idToken: tokens.id_token!,
    // audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  if (!payload) throw new Error("Invalid Google token");

  let encryptedSecret;
  if (refresh_token) {
    encryptedSecret = encryptToken(refresh_token);
  }

  let user = await User.findOneAndUpdate(
    { googleId: payload.sub },
    {
      $set: {
        googleRefreshToken: encryptedSecret, // Сохраняем { iv, encryptedData }
        googleId: payload.sub,
        email: payload.email,
        name: payload.name,
      },
    },
    { upsert: true, new: true },
  );
  // Ищем или создаем юзера
  // let user = await User.findOne({ googleId: payload.sub });

  // if (!user) {
  //   user = await User.create({
  //     googleId: payload.sub,
  //     email: payload.email,
  //     name: payload.name,
  //     // Сохраняем Refresh Token, чтобы Hacksly мог забирать данные Fit в фоне
  //     googleRefreshToken: tokens.refresh_token,
  //   });
  // } else if (tokens.refresh_token) {
  //   // Обновляем токен, если Google прислал новый
  //   user.googleRefreshToken = tokens.refresh_token;
  //   await user.save();
  // }

  // Создаем вашу внутреннюю сессию (куку)
  const sessionToken = jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET as string,
    { expiresIn: "7d" },
  );

  return { user, sessionToken };
};

// export const authGoogle = async (token: string) => {
//   // 1. Проверяем токен в Google
//   const ticket = await client.verifyIdToken({
//     idToken: token,
//     audience: process.env.GOOGLE_CLIENT_ID,
//   });

//   const payload = ticket.getPayload();
//   if (!payload) throw new Error('Invalid Google token');

//   const { sub: googleId, email, name, picture } = payload;

//   // 2. Ищем или создаем юзера в базе
//   let user = await User.findOne({ googleId });
//   if (!user) {
//     user = await User.create({ googleId, email, name, picture });
//   }

//   // 3. Создаем наш JWT (паспорт нашего приложения)
// const sessionToken = jwt.sign(
//   { userId: user._id, role: user.role },
//   process.env.JWT_SECRET as string,
//   { expiresIn: '7d' }
// );

//   return { user, sessionToken };
// };
