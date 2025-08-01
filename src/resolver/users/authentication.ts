import { User, IUser, Context } from "../../models";
import { AuthenticationError, ApolloError } from "apollo-server-core";

export const loginUser = async (context: Context, login: IUser): Promise<IUser> => {
  if (!context.isTermsAccepted) throw new AuthenticationError("login_fail");

  const dbUser: IUser | null = await User.findOne({ username: login.username });

  if (!dbUser) throw new AuthenticationError("login_fail");

  const compareResult = await dbUser.comparePassword(login.password);
  if (!compareResult) throw new AuthenticationError("login_fail");

  const user = dbUser.toJSON();
  if (!context.session) throw new ApolloError("login_session_init", "login_session_init");
  context.session.user = user._id;
  return user;
};
