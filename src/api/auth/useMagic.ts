import { useMutation } from "@tanstack/react-query";
import { JSON_HEADERS } from "@infinidream/shared/constants/auth.constants";
import { MagicFormValues } from "@/schemas/magic.schema";
import { ApiResponse } from "@infinidream/shared/types/api.types";
import { User } from "@infinidream/shared/types/auth.types";
import { axiosClient } from "@infinidream/shared/client/axios.client";
import { MagicLoginFormValues } from "@/schemas/login.schema";

export const MAGIC_MUTATION_KEY = "magic";

const magic = async (
  values: Partial<MagicFormValues | MagicLoginFormValues>,
) => {
  return axiosClient
    .post(`/v2/auth/magic`, values, {
      headers: JSON_HEADERS,
    })
    .then((res) => {
      return res.data;
    });
};

export const useMagic = () => {
  return useMutation<
    ApiResponse<{ user: User }>,
    Error,
    Partial<MagicFormValues | MagicLoginFormValues>
  >({ mutationFn: magic, mutationKey: [MAGIC_MUTATION_KEY] });
};

export default useMagic;
