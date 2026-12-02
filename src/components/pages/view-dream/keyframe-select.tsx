import { useState } from "react";
import { useKeyframes } from "@/api/keyframe/query/useKeyframes";
import type { Control } from "react-hook-form";
import { Controller, useWatch } from "react-hook-form";
import type { UpdateDreamFormValues } from "@/forms/dream-edit-form";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faImage } from "@fortawesome/free-solid-svg-icons";
import Select from "@/components/shared/select/select";
import type { PlacesType } from "react-tooltip";
import { getKeyframeRoute } from "@infinidream/shared/utils/router.util";

type KeyframeSelectProps = {
  name: "startKeyframe" | "endKeyframe";
  placeholder: string;
  control: Control<UpdateDreamFormValues>;
  editMode: boolean;
  tooltipPlace?: PlacesType;
};

export const KeyframeSelect = ({
  name,
  control,
  placeholder,
  editMode,
  tooltipPlace,
}: KeyframeSelectProps) => {
  const [keyframeSearch, setKeyframeSearch] = useState<string>("");

  const { data: keyframesData, isPending: isKeyframesLoading } = useKeyframes({
    search: keyframeSearch,
  });

  const selectedKeyframeOption = useWatch({ control, name });

  const keyframesOptions = (keyframesData?.data?.keyframes ?? [])
    .filter((keyframe) => keyframe.name)
    .map((keyframe) => ({
      label: keyframe?.name ?? "-",
      value: keyframe?.uuid,
    }));

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Select
          {...field}
          onChange={(option: unknown) => {
            const opt = option as { label: string; value: string } | null;
            if (!opt) {
              field.onChange({ label: undefined, value: undefined });
            } else {
              field.onChange(opt);
            }
          }}
          isClearable={editMode && !!selectedKeyframeOption?.value}
          placeholder={placeholder}
          isDisabled={!editMode}
          isLoading={isKeyframesLoading}
          before={<FontAwesomeIcon icon={faImage} />}
          options={keyframesOptions}
          onInputChange={(newValue) => setKeyframeSearch(newValue)}
          tooltipPlace={tooltipPlace}
          to={getKeyframeRoute(selectedKeyframeOption?.value)}
        />
      )}
    />
  );
};
