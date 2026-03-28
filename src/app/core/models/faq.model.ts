export interface IFAQ {
  _id: string;
  question: string;
  answer: string;
  category?: string
}

export interface IFAQRes {
  message: string;
  data: IFAQ[] | IFAQ;
}