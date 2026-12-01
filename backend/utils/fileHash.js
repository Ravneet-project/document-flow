
import crypto from "crypto";

const generateFileHash = (fileBuffer) => {
  return crypto
    .createHash("sha256")
    .update(fileBuffer)
    .digest("hex");
};

export default generateFileHash;
