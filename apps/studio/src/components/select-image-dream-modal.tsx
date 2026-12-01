import React, { useState, useMemo, useCallback } from "react";
import moment from "moment";
import type { Dream } from "@infinidream/shared/types/dream.types";
import { useMyImageDreams } from "@infinidream/shared/api/dream/query/useMyImageDreams";
import { useDebounce } from "@infinidream/shared/hooks/useDebounce";
import { useInfiniteScrollSentinel } from "@infinidream/shared/hooks/useInfiniteScrollSentinel";
import { FORMAT } from "@infinidream/shared/constants/moment.constants";
import { useLightboxA11y } from "../hooks/useLightboxA11y";
import { useUuidSelection } from "../hooks/useUuidSelection";
import { SelectImageDreamCard } from "./select-image-dream-card";
import {
  Overlay,
  Panel,
  Header,
  Title,
  CloseBtn,
  SearchRow,
  SearchInput,
  Body,
  EmptyMsg,
  SkeletonCard,
  Footer,
  CountLabel,
  FooterButtons,
  CancelBtn,
  AddBtn,
  LoadingMore,
  Sentinel,
} from "./select-modal.styled";
import { Grid } from "./select-image-dream-modal.styled";

interface Props {
  onClose: () => void;
  /** Dream UUIDs already present in the caller's collection; shown as
   *  "already added" and skipped on add. */
  existingDreamUuids: Set<string>;
  /** Receives the selected dreams that are not already present. The caller
   *  owns the mapping into its own store shape (flow frame vs studio image). */
  onAdd: (dreams: Dream[]) => void;
  /** A single pick replaces the previous selection; the default allows many. */
  selectionLimit?: 1;
}

export const SelectImageDreamModal: React.FC<Props> = ({
  onClose,
  existingDreamUuids,
  onAdd,
  selectionLimit,
}) => {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);

  const {
    data,
    isPending: isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useMyImageDreams(debouncedSearch || undefined);

  const { rootRef, sentinelRef } = useInfiniteScrollSentinel<HTMLDivElement>({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  });

  const dreams = useMemo(
    () => data?.pages.flatMap((p) => p.data?.dreams ?? []) ?? [],
    [data],
  );

  const madeByUuid = useMemo(
    () =>
      new Map(
        dreams.map((d): [string, string] => [
          d.uuid,
          d.created_at ? moment(d.created_at).format(FORMAT) : d.name,
        ]),
      ),
    [dreams],
  );

  const { selectedUuids, toggle, replace } = useUuidSelection();
  const handleToggle = useCallback(
    (uuid: string) => {
      if (selectionLimit === 1) {
        replace(selectedUuids.has(uuid) ? [] : [uuid]);
      } else {
        toggle(uuid);
      }
    },
    [selectionLimit, selectedUuids, replace, toggle],
  );

  const handleAdd = useCallback(() => {
    const picked = dreams.filter(
      (dream) =>
        selectedUuids.has(dream.uuid) && !existingDreamUuids.has(dream.uuid),
    );
    if (picked.length > 0) onAdd(picked);
    onClose();
  }, [dreams, selectedUuids, existingDreamUuids, onAdd, onClose]);

  const isEmpty = !isLoading && dreams.length === 0;
  const totalCount = data?.pages[0]?.data?.count ?? dreams.length;

  // Escape closes, Tab stays inside, the page behind stops scrolling.
  const overlayRef = useLightboxA11y<HTMLDivElement>(onClose);

  return (
    <Overlay
      ref={overlayRef}
      tabIndex={-1}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="My Image Library"
    >
      <Panel onClick={(e) => e.stopPropagation()}>
        <Header>
          <Title>My Image Library</Title>
          <CloseBtn onClick={onClose} aria-label="Close">
            &times;
          </CloseBtn>
        </Header>

        <SearchRow>
          <SearchInput
            placeholder="Search images..."
            aria-label="Search images"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-autofocus
          />
        </SearchRow>

        <Body ref={rootRef}>
          {isLoading ? (
            <Grid>
              {Array.from({ length: 12 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </Grid>
          ) : isEmpty ? (
            <EmptyMsg>
              {debouncedSearch
                ? "No images match your search."
                : "No image dreams yet. Upload images in the studio to see them here."}
            </EmptyMsg>
          ) : (
            <>
              <Grid>
                {dreams.map((dream) => (
                  <SelectImageDreamCard
                    key={dream.uuid}
                    dream={dream}
                    made={madeByUuid.get(dream.uuid) ?? dream.name}
                    isSelected={selectedUuids.has(dream.uuid)}
                    alreadyAdded={existingDreamUuids.has(dream.uuid)}
                    onToggle={selectionLimit === 1 ? handleToggle : toggle}
                  />
                ))}
              </Grid>
              <Sentinel ref={sentinelRef} aria-hidden="true" />
              {isFetchingNextPage && <LoadingMore>Loading more...</LoadingMore>}
            </>
          )}
        </Body>

        <Footer>
          <CountLabel>
            {selectedUuids.size > 0
              ? `${selectedUuids.size} selected`
              : `${totalCount} image${totalCount !== 1 ? "s" : ""}`}
          </CountLabel>
          <FooterButtons>
            <CancelBtn onClick={onClose}>Cancel</CancelBtn>
            <AddBtn onClick={handleAdd} disabled={selectedUuids.size === 0}>
              {selectionLimit === 1
                ? "Use image"
                : `Add${
                    selectedUuids.size > 0 ? ` (${selectedUuids.size})` : ""
                  }`}
            </AddBtn>
          </FooterButtons>
        </Footer>
      </Panel>
    </Overlay>
  );
};
