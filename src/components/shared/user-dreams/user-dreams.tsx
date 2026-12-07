import { useMemo } from "react";
import { useFeed } from "@/api/feed/query/useFeed";
import { Column, ItemCard, ItemCardList, Row } from "@/components/shared";
import Text from "@/components/shared/text/text";
import { useTranslation } from "react-i18next";
import type { Dream } from "@infinidream/shared/types/dream.types";
import type { Playlist } from "@infinidream/shared/types/playlist.types";
import type { FeedItemFilterType } from "@/types/feed.types";
import type { ItemType } from "../item-card/item-card";
import InfiniteScroll from "react-infinite-scroll-component";
import { Loader } from "../loader/loader";
import { useTheme } from "styled-components";

type UserDreamsProps = {
  userUUID?: string;
  grid?: boolean;
  columns?: number;
  type?: FeedItemFilterType;
  mediaType?: "image" | "video";
  search?: string;
};

const UserDreams: React.FC<UserDreamsProps> = ({
  userUUID,
  grid,
  columns = 2,
  type,
  mediaType,
  search,
}) => {
  const { t } = useTranslation();
  const theme = useTheme();

  const {
    data: feedData,
    isPending: isFeedLoading,
    isRefetching: isFeedRefetching,
    fetchNextPage: fetchNextFeedPage,
    hasNextPage: hasNextFeedPage,
  } = useFeed({
    userUUID,
    type,
    mediaType,
    search,
  });

  const feed = useMemo(
    () => feedData?.pages.flatMap((page) => page.data?.feed ?? []) ?? [],
    [feedData],
  );
  const feedDataLength = useMemo(() => feed.length, [feed]);

  return (
    <Row flex="auto">
      <Column flex="auto">
        {isFeedLoading || isFeedRefetching ? (
          <Loader />
        ) : feed?.length ? (
          <InfiniteScroll
            dataLength={feedDataLength}
            next={fetchNextFeedPage}
            hasMore={hasNextFeedPage ?? false}
            loader={<Loader />}
            endMessage={
              !isFeedLoading && (
                <Row justifyContent="center" mt="2rem">
                  <Text color={theme.textPrimaryColor}>
                    {t("components.infinite_scroll.end_message")}
                  </Text>
                </Row>
              )
            }
          >
            <ItemCardList grid={grid} columns={columns}>
              {feed?.map((feedItem) => {
                let item;
                if (feedItem.type === "dream") {
                  item = {
                    ...feedItem.dreamItem,
                    user: feedItem.user,
                  } as Dream;
                } else if (feedItem.type === "playlist") {
                  item = {
                    ...feedItem.playlistItem,
                    user: feedItem.user,
                  } as Playlist;
                }
                return (
                  <ItemCard
                    type={feedItem.type as ItemType}
                    item={item}
                    key={feedItem.id}
                    size="lg"
                    showPlayButton
                  />
                );
              })}
            </ItemCardList>
          </InfiniteScroll>
        ) : (
          <Text>{t("components.my_dreams.empty")}</Text>
        )}
      </Column>
    </Row>
  );
};

export default UserDreams;
