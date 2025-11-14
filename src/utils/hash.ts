
const hashPassword = async(password: string) => {
  return `hash_${password}`;
}


export {
  hashPassword
}