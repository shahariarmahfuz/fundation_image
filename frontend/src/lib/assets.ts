import fs from "node:fs";
import path from "node:path";

function publicFileExists(relPath: string): boolean {
  try {
    return fs.existsSync(path.join(process.cwd(), "public", relPath));
  } catch {
    return false;
  }
}

export function getAssetAvailability() {
  return {
    hasLogo: publicFileExists("images/logo.png"),
    hasBornomalaRegular: publicFileExists("fonts/Bornomala-Regular.woff2"),
    hasBornomalaBold: publicFileExists("fonts/Bornomala-Bold.woff2"),
  };
}
