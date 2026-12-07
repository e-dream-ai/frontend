import type React from "react";
import type { PlacesType } from "react-tooltip";
import { Tooltip } from "react-tooltip";
import LinkifyImport from "react-linkify";
import { cjsDefault } from "@/utils/cjs-default.util";
import StyledInput, {
  DisabledInput,
  InputAfter,
  InputBefore,
  InputError,
  InputGroup,
  InputRow,
} from "./input.styled";
import { Anchor, AnchorLink } from "..";
import { useFormContext } from "react-hook-form";

const Linkify = cjsDefault(LinkifyImport);

export type InputProps = React.ComponentProps<"input"> & {
  linkify?: boolean;
  href?: string;
  to?: string;
  resolveInternalLink?: (value: string) => string | null;
  before?: React.ReactNode;
  after?: React.ReactNode;
  error?: string;
  outlined?: boolean;
  tooltipPlace?: PlacesType;
  hideTooltip?: boolean;
  /** Shown read-only when the value is empty, instead of "-". */
  emptyText?: string;
  onClickAfter?: () => void;
};

export const Input = ({
  before,
  after,
  onClickAfter,
  error,
  disabled,
  outlined,
  value,
  linkify,
  href,
  to,
  resolveInternalLink,
  name,
  placeholder,
  tooltipPlace = "right",
  hideTooltip,
  emptyText,
  ...props
}: InputProps) => {
  const internalLinkTo =
    disabled && typeof value === "string" && value
      ? resolveInternalLink?.(value)
      : undefined;
  return (
    <InputGroup>
      {!hideTooltip && (
        <Tooltip id={name} place={tooltipPlace} content={placeholder} />
      )}
      <InputRow
        className="input-control"
        outlined={outlined}
        data-tooltip-id={name}
      >
        {before && <InputBefore>{before}</InputBefore>}
        {disabled ? (
          <DisabledInput>
            {emptyText && (value === "" || value == null) ? (
              emptyText
            ) : internalLinkTo ? (
              <AnchorLink type="secondary" to={internalLinkTo}>
                {value}
              </AnchorLink>
            ) : linkify ? (
              <Linkify
                componentDecorator={(decoratedHref, decoratedText, key) => (
                  <Anchor
                    target="_blank"
                    type="secondary"
                    href={decoratedHref}
                    key={key}
                  >
                    {decoratedText}
                  </Anchor>
                )}
              >
                {value || "-"}
              </Linkify>
            ) : to ? (
              <AnchorLink type="secondary" to={to}>
                {value}
              </AnchorLink>
            ) : href ? (
              <Anchor type="secondary" href={href}>
                {value}
              </Anchor>
            ) : typeof value === "string" || value === 0 ? (
              value
            ) : (
              value || "-"
            )}
          </DisabledInput>
        ) : (
          <StyledInput
            disabled={disabled}
            name={name}
            placeholder={placeholder}
            {...props}
          />
        )}
        {after && <InputAfter onClick={onClickAfter}>{after}</InputAfter>}
      </InputRow>
      {error && <InputError>{error}</InputError>}
    </InputGroup>
  );
};

export const FormInput = (props: InputProps) => {
  const {
    watch,
    formState: { errors },
  } = useFormContext();
  const watchedValue = props.name ? watch(props.name) : props.value;

  // Get the error for this specific field
  const error = props.name
    ? errors?.[props.name]?.message?.toString()
    : undefined;

  return <Input {...props} value={watchedValue} error={error} />;
};

export default Input;
