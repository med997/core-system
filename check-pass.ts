
import * as bcrypt from 'bcryptjs';

async function main() {
  const hash = '$2b$10$XamzW1OMTEMexhPMunbRdeGDojNaAD6OzwZWGJ2HMqXqc131J6ioS';
  const match = await bcrypt.compare('admin123', hash);
  console.log('Password "admin123" matches hash:', match);
}

main();
