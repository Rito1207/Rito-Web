import React from 'react'
import { useVideoPlayer, VideoView } from 'expo-video'

export function Video({ source, style, isLooping, resizeMode, useNativeControls }) {
  const player = useVideoPlayer(source.uri, instance => { instance.loop = Boolean(isLooping) })
  return <VideoView player={player} style={style} contentFit={resizeMode} nativeControls={useNativeControls} />
}
