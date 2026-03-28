export interface ITestimonial {
  _id: string;
  user: {
    _id: string;
    name: string;
  };
  content: string;
  rating: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

export interface ITestimonialRes {
  message: string;
  data: ITestimonial;
}

export interface ITestimonialsRes {
  message: string;
  data: ITestimonial[];
}

export interface IMessageRes {
  message: string;
  data?: ITestimonial;
}