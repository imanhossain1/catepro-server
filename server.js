
// import "dotenv/config";

// import app from "./src/app.js";
// import { connectDB } from "./src/config/db.js";

// const PORT = process.env.PORT || 5000;

// // MongoDB connected হওয়ার পর server চালু হবে
// if (process.env.NODE_ENV !== "production") {
//   connectDB()
//     .then(() => {
//       app.listen(PORT, () => {
//         console.log(`CaterPro server running on port ${PORT}`);
//       });
//     })
//     .catch((error) => {
//       console.error("CaterPro server startup failed:", error);
//       process.exit(1);
//     });
// }

// export default app;
import "dotenv/config";

import app from "./src/app.js";
import { connectDB } from "./src/config/db.js";

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`CaterPro server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("CaterPro server startup failed:", error);
    process.exit(1);
  });

export default app;