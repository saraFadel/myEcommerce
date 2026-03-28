export interface IUserData{
    _id: string
    name: string,
    email: string,
    password: string,
    role:  'admin' | 'user',
    address: string,
    isDeleted: boolean; 
    createdAt?: string;
}

export interface IUserRes{
    message: string,
    data: IUserData
}


export interface IUsersRes{
    message: string,
    data: IUserData[]
}

export interface IUserListRes {
  message: string;
  data: IUserData[];
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
}
