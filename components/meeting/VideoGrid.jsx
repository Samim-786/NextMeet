"use client";

import VideoTile from "./VideoTile";

export default function VideoGrid({
  localStream,
  peers,
  audioEnabled,
  videoEnabled,
  isScreenSharing,
  activeSpeaker,
  isHandRaised, // ✅ NEW
}) {
  const peersArray = Object.entries(peers || {});
  const totalCount = 1 + peersArray.length;

  // Dynamic grid
  const columns = Math.ceil(Math.sqrt(totalCount));
  const rows = Math.ceil(totalCount / columns);
  const gridStyle = {
    gridTemplateColumns: `repeat(${columns}, 1fr)`,
    gridTemplateRows: `repeat(${rows}, 1fr)`,
  };

  // Screen share detection
  const screenSharingPeer = peersArray.find(([, peer]) => peer?.isScreenSharing);
  const someoneSharing = isScreenSharing || screenSharingPeer;

  // ================= SCREEN SHARE LAYOUT =================
  if (someoneSharing) {
    const sharedStream = isScreenSharing
      ? localStream
      : screenSharingPeer?.[1]?.stream;

    const sharedUserName = isScreenSharing
      ? "You"
      : screenSharingPeer?.[1]?.userName;

    const sharedAudioEnabled = isScreenSharing
      ? audioEnabled
      : screenSharingPeer?.[1]?.audioEnabled;

    const sharedVideoEnabled = isScreenSharing
      ? videoEnabled
      : screenSharingPeer?.[1]?.videoEnabled;

    const sharedHandRaised = isScreenSharing
      ? isHandRaised
      : screenSharingPeer?.[1]?.isHandRaised;

    return (
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "1fr 240px",
          gap: 12,
          padding: "12px 16px",
          overflow: "hidden",
        }}
      >
        {/* Main screen share */}
        <div style={{ overflow: "hidden", borderRadius: 16 }}>
          {sharedStream && (
            <VideoTile
              stream={sharedStream}
              userName={sharedUserName}
              isLocal={isScreenSharing}
              audioEnabled={sharedAudioEnabled}
              videoEnabled={sharedVideoEnabled}
              isScreenSharing={true}
              isLarge={true}
              isHandRaised={sharedHandRaised} // ✅ FIXED
            />
          )}
        </div>

        {/* Sidebar */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            overflowY: "auto",
          }}
        >
          {!isScreenSharing && localStream && (
            <VideoTile
              stream={localStream}
              userName="You"
              isLocal={true}
              audioEnabled={audioEnabled}
              videoEnabled={videoEnabled}
              isHandRaised={isHandRaised} // ✅ FIXED
            />
          )}

          {peersArray
            .filter(([, peer]) => !peer?.isScreenSharing)
            .map(([socketId, peer]) =>
              peer.stream && (
                <VideoTile
                  key={socketId}
                  stream={peer.stream}
                  userName={peer.userName}
                  audioEnabled={peer.audioEnabled}
                  videoEnabled={peer.videoEnabled}
                  isSpeaking={activeSpeaker === socketId}
                  isHandRaised={peer.isHandRaised} // ✅ FIXED
                />
              )
            )}
        </div>
      </div>
    );
  }

  // ================= NORMAL GRID =================
  return (
    <div
      style={{
        flex: 1,
        display: "grid",
        ...gridStyle,
        gap: 12,
        padding: "12px 16px",
        height: "100%",
        overflow: "hidden",
      }}
    >
      {/* Local user */}
      {localStream && (
        <VideoTile
          stream={localStream}
          userName="You"
          isLocal={true}
          audioEnabled={audioEnabled}
          videoEnabled={videoEnabled}
          isScreenSharing={isScreenSharing}
          isLarge={totalCount === 1}
          isHandRaised={isHandRaised} // ✅ FIXED
        />
      )}

      {/* Remote users */}
      {peersArray.map(([socketId, peer]) =>
        peer.stream && (
          <VideoTile
            key={socketId}
            stream={peer.stream}
            userName={peer.userName}
            audioEnabled={peer.audioEnabled}
            videoEnabled={peer.videoEnabled}
            isScreenSharing={peer.isScreenSharing}
            isSpeaking={activeSpeaker === socketId}
            isHandRaised={peer.isHandRaised} // ✅ FIXED
          />
        )
      )}
    </div>
  );
}