import { z } from "zod";

export const changeNameSchema = z.object({
  newUserName: z.string().trim().min(1).max(50),
});
