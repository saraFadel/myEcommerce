export interface IProduct{
    _id: string,
    name: string,
    slug: string,
    desc: string,
    stock: number,
    price: number,
    imgURL: string,
    category: {
        _id: string,
        name: string,
        slug: string,
        parentId: {
            _id: string,
            name: string
        }
    },
    createdAt: string
}


export interface IProductsRes{
    message: string,
    data: IProduct[]
}

export interface IProductRes{
    message: string,
    data: IProduct
}