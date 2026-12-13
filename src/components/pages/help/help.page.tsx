import { Anchor, Button, Row } from "@/components/shared";
import { Card } from "@/components/shared/card/card";
import Container from "@/components/shared/container/container";
import { Section } from "@/components/shared/section/section";
import { ROUTES } from "@infinidream/shared/constants/routes.constants";
import Play from "@/icons/play";
import PlaylistPlay from "@infinidream/shared/icons/playlist-play";
import router from "@/routes/router";
import styled from "styled-components";

const SECTION_ID = "help";
const HELP_VIDEO_URL =
  "https://www.youtube.com/embed/yHrwo4asw4Y?si=SFBEZNR6_ECSxfgb";

const HelpGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 1.5rem;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

// Card components
const HelpCard = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  padding: 1.25rem;
  /* Same as the cards on the landing page */
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
`;

const CardTitle = styled.h3`
  margin: 0;
  font-size: 1.4rem !important;
  color: ${(props) => props.theme.textAccentColor};
`;

const CardText = styled.div`
  margin: 0;
  color: ${(props) => props.theme.textAccentColor};
  line-height: 1.45;
`;

const TipsList = styled.ul`
  margin: 0 0 0 1.2rem;
  padding: 0;
  color: ${(props) => props.theme.textAccentColor};

  li + li {
    margin-top: 0.5rem;
  }
`;

// A list that follows a sentence inside a CardText: the space above it matches
// the space between its items.
const InlineList = styled(TipsList)`
  margin-top: 0.5rem;
`;

// Media components
const VideoFrame = styled.iframe`
  width: 100%;
  aspect-ratio: 16 / 9;
  border: none;
`;

const RemoteImage = styled.img`
  display: block;
  width: 100%;
  margin: 0.9rem auto 0;
  border-radius: 8px;
  border: 1px solid ${(props) => props.theme.colorBackgroundSecondary};
`;

const InlineImage = styled.img`
  float: right;
  clear: right;
  width: 80px;
  height: auto;
  margin: 0.2rem 0 0.4rem 0.8rem;
  border-radius: 6px;
`;

const PlaylistIconBubble = styled.div`
  float: right;
  width: min(20%, 240px);
  aspect-ratio: 1 / 1;
  margin: 0 0 0.8rem 1rem;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${(props) => props.theme.black};
  color: ${(props) => props.theme.textAccentColor};
`;

const PlaylistIcon = styled(PlaylistPlay)`
  width: 70%;
  height: auto;
`;

const PlayIconBubble = styled(PlaylistIconBubble)``;

const PlayIcon = styled(Play)`
  width: 50%;
  height: auto;
`;

const ButtonRow = styled.div`
  clear: both;
  margin-top: 1.25rem;
  display: flex;
  justify-content: center;
`;

// Takes up the space left in the card and centers the button in it, so the
// button sits halfway between the end of the text and the card's bottom edge.
// The padding makes up the difference between the card's gap (0.9rem, above)
// and its padding (1.25rem, below).
const BottomButtonRow = styled(ButtonRow)`
  flex: 1;
  align-items: center;
  margin-top: 0;
  padding-top: 0.35rem;
`;

export const HelpPage: React.FC = () => {
  return (
    <Container>
      <h2>Help</h2>
      <Section id={SECTION_ID}>
        <Row justifyContent="space-between" separator mb={0} />

        <HelpGrid>
          <HelpCard flex="auto">
            <CardTitle>Install the App</CardTitle>
            <CardText>
              Now that you have an account, install the Infinidream app and
              screensaver on your computer. Then read on to learn how it all
              works.
            </CardText>
            <BottomButtonRow>
              <Button
                buttonType="secondary"
                onClick={() =>
                  window.open(ROUTES.INSTALL, "_blank", "noopener,noreferrer")
                }
              >
                Install
              </Button>
            </BottomButtonRow>
          </HelpCard>

          <HelpCard flex="auto">
            <CardTitle>Connection</CardTitle>
            <CardText>
              The Infinidream app connects to your account through the cloud, so
              you can control it from this website, on your computer or your
              phone.
            </CardText>
            <CardText>
              <InlineImage
                src="/images/avatar-gray.webp"
                alt="Avatar with gray indicator"
                loading="lazy"
              />
              <InlineImage
                src="/images/avatar-green.webp"
                alt="Avatar with green indicator"
                loading="lazy"
              />
              There is a dot next to your avatar at the top right of every page.
              It shows whether a screen is connected.
              <InlineList>
                <li>Gray means no screen is connected.</li>
                <li>Green means one is, and this site can control it.</li>
              </InlineList>
            </CardText>
          </HelpCard>

          <HelpCard flex="auto">
            <CardTitle>Remote control</CardTitle>
            <CardText>
              When a screen is connected, the green dot appears, and the remote
              control appears in a tray at the bottom of every page. Its top row
              shows the dream that is playing: its thumbnail, title, and artist,
              then the timecode and the playback speed in frames per second
              (fps).
              <RemoteImage
                src="/images/thumb-title-artist.webp"
                alt="Thumbnail, title, artist, and timecode"
                loading="lazy"
              />
            </CardText>
          </HelpCard>

          <HelpCard flex="auto">
            <CardTitle>Remote buttons</CardTitle>
            <CardText>
              The second row has the main controls, starting with the four
              directions: left and right for skipping to the previous and next
              dream, up and down for like and dislike of the current dream. A
              dream you dislike will never be shown again, and your likes help
              us learn to generate better dreams.
            </CardText>
            <CardText>
              In the middle are three toggles: CC shows the credits and
              timecode, then repeat and shuffle.
            </CardText>
            <CardText>
              On the right, the turtle slows playback down and the rabbit speeds
              it up.
              <RemoteImage
                src="/images/rc.webp"
                alt="Remote control screenshot"
                loading="lazy"
              />
            </CardText>
          </HelpCard>

          <HelpCard flex="auto">
            <CardTitle>Remote page</CardTitle>
            <CardText>
              The dedicated remote control page has the same controls as the
              tray, plus an array of buttons for more: setting the speed
              directly, brightness, pausing, and skipping backward and forward.
              It also shows the current playlist.
              <RemoteImage
                src="/images/remote-buttons.webp"
                alt="Array of buttons on the dedicated remote page"
                loading="lazy"
              />
            </CardText>
            <BottomButtonRow>
              <Button
                buttonType="secondary"
                onClick={() => router.navigate(ROUTES.REMOTE_CONTROL)}
              >
                Open Remote
              </Button>
            </BottomButtonRow>
          </HelpCard>

          {/* Playlist browser card */}
          <HelpCard flex="auto">
            <CardTitle>Playlists and Dreams</CardTitle>
            <CardText>
              <PlaylistIconBubble>
                <PlaylistIcon />
              </PlaylistIconBubble>
              To change what is playing, choose a playlist in the playlist
              browser. Click the triangle with lines icon on a playlist's
              thumbnail to start it, and it will keep playing forever.
            </CardText>
            <CardText>
              <PlayIconBubble>
                <PlayIcon />
              </PlayIconBubble>
              Each playlist is made of many dreams. You can also play a single
              dream with the plain triangle icon on its thumbnail. When that
              dream finishes, the playlist you were on resumes.
            </CardText>
            <BottomButtonRow>
              <Button
                buttonType="secondary"
                onClick={() => router.navigate(ROUTES.PLAYLISTS)}
              >
                Open playlist browser
              </Button>
            </BottomButtonRow>
          </HelpCard>

          {/* Keyboard control card */}
          <HelpCard flex="auto">
            <CardTitle>Keyboard control</CardTitle>
            <CardText>
              You can also control the app directly with the keyboard, the
              pointer, and its menus and dialogs.
            </CardText>
            <TipsList>
              <li>
                The left and right arrow keys skip to the previous and next
                dream in the playlist.
              </li>
              <li>
                The up and down arrow keys like and dislike the current dream.
              </li>
              <li>The A and D keys slow down and speed up playback.</li>
            </TipsList>
            <CardText>
              Press F1 to open the help overlay, which lists all the keyboard
              commands.
            </CardText>
          </HelpCard>

          {/* Video card */}
          <HelpCard flex="auto">
            <CardTitle>Installation and basic usage</CardTitle>
            <VideoFrame
              src={HELP_VIDEO_URL}
              title="infinidream installation and basic usage walkthrough"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </HelpCard>

          {/* Quick tips card */}
          <HelpCard flex="auto">
            <CardTitle>Quick tips</CardTitle>
            <TipsList>
              <li>
                AirPlay connects your laptop to a TV without cables, but an HDMI
                cable gives the best quality.
              </li>
              <li>
                For a better experience, increase the disk cache in the app's
                settings.
              </li>
              <li>Like and dislike often, to personalize what you see.</li>
              <li>Press B to report a problem with a dream.</li>
            </TipsList>
          </HelpCard>

          {/* Links card */}
          <HelpCard flex="auto">
            <CardTitle>Links to Go Deeper</CardTitle>
            <TipsList>
              <li>
                Use the{" "}
                <Anchor
                  target="_blank"
                  rel="noreferrer"
                  href="https://github.com/e-dream-ai/python-api"
                >
                  Python API
                </Anchor>{" "}
                to connect your own code, and even create your own infinite
                artworks.
              </li>
              <li>
                Apply to our{" "}
                <Anchor
                  target="_blank"
                  rel="noreferrer"
                  href="https://forms.gle/JsZb4TRdw3jq65Bc8"
                >
                  Creators Program
                </Anchor>{" "}
                to upload your own dreams and generate new ones on our GPUs.
              </li>
              <li>
                Visit our{" "}
                <Anchor
                  target="_blank"
                  rel="noreferrer"
                  href="https://infinidream.ai/"
                >
                  home page
                </Anchor>{" "}
                to learn more.
              </li>
            </TipsList>
          </HelpCard>

          {/* Updates card */}
          <HelpCard flex="auto">
            <CardTitle>Updates</CardTitle>
            <CardText>
              On a Mac, the Infinidream app updates itself each time you run it,
              but the screensaver cannot update on its own. When a newer version
              is available, the screensaver shows{" "}
              <strong style={{ color: "#f0c000" }}>"&bull;Update"</strong> in
              yellow in the lower-right corner of the screen. When you see it,
              run the app once, and it will update both itself and the
              screensaver.
            </CardText>
            <CardText>
              The Windows and Linux versions do not update themselves.
            </CardText>
          </HelpCard>

          {/* Web client card */}
          <HelpCard flex="auto">
            <CardTitle>Web player</CardTitle>
            <CardText>
              There is also a prototype web player that runs in any modern
              browser, with nothing to install. Click the button below to try
              it.
            </CardText>
            <CardText>
              The web player shows every dream at full resolution, but it
              streams them instead of storing them on your computer. It does not
              have the app's smooth speed control, or seamless joins between
              dreams.
            </CardText>
            <BottomButtonRow>
              <Button
                buttonType="secondary"
                onClick={() =>
                  router.navigate(`${ROUTES.REMOTE_CONTROL}?autoplay=1`)
                }
              >
                Start web player
              </Button>
            </BottomButtonRow>
          </HelpCard>
        </HelpGrid>
      </Section>
    </Container>
  );
};

export default HelpPage;
