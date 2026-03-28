export interface ICategory{
    _id: string,
    name: string,
    slug: string,
    parentId: string | null,
    isDeleted: boolean
}


export interface ICategoryRes{
   message: string,
   data: ICategory
}

export interface ICategoriesRes{
   message: string,
   data: ICategory[]
}