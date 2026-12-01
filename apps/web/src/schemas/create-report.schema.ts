import { z } from "zod";
import { UNLICENSED_TYPE_ID } from "@/constants/report.constants";
import { requiredSelectOption } from "@infinidream/shared/schemas/form-fields";

const linkUrl = z.url({ protocol: /^(https?|ftp)$/ });

export type CreateReportFormRequest = {
  dreamUUID: string;
  typeId: number;
  comments?: string;
  link?: string;
};

export const CreateReportSchema = z
  .object({
    type: requiredSelectOption(
      z.number().positive("type.value must be a positive number"),
      "Type is required.",
    ),
    comments: z.string().optional(),
    link: z
      .string()
      .refine(
        (value) => value === "" || linkUrl.safeParse(value).success,
        "link must be a valid URL",
      )
      .optional(),
  })
  .refine(
    (report) =>
      report.type.value !== UNLICENSED_TYPE_ID || Boolean(report.link),
    { path: ["link"], error: "Link is required for this type" },
  );

export type CreateReportFormValues = z.infer<typeof CreateReportSchema>;
