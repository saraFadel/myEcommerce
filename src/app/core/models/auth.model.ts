export interface ILoginData{
    email: string,
    password: string
}

export interface ILoginRes{
    message: string,
    data: string
}


export interface ITokenData{
    _id: string,
    name: string,
    role: string,
    iat: number,
    exp: number
}