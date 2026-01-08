export type LoginResponse = {
  access_token: string;
  user: {
    email: string;
    name: string;
    role: string;
    permissions: string[];
  };
};

export type LoginParams = {
  email: string;
  password: string;
};
