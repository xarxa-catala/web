import { createEffect, createResource, For, Show } from "solid-js"
import { createStore } from "solid-js/store";
import { useParams, useSearchParams } from "solid-start"
import { EpisodeCover } from "~/components/EpisodeCover"
import { Episode } from "~/models/Episode"
import { Season } from "~/models/Season"
import { VideoPlayer } from "~/components/VideoPlayer"
import { setFullScreen } from "~/root"
import { getSeasonDetail } from "~/service"
import { ShowCover } from "~/components/ShowCover"
import { parseEpisodeName, removeNumericPrefix } from "~/utils"

const defaultSeason: Season = { id: 0, nom: "", cover: undefined, description: "", videos: [], disabled: false }

const watch_percentage_to_completed = 0.85



type EpisodeProgress = {
    watched: boolean;
    timestamp: number;
    duration: number;
};

type PlayableEpisode = Episode & { url: string };

export default function SeasonPage() {
    const params = useParams<{ id: string }>();
    const [searchParams, setSearchParams] =
        useSearchParams<{ episodeId: string }>();

    const [season] = createResource(getSeasonEpisodes, {
        initialValue: defaultSeason
    });

    // Load watch history for this season
    const storageKey = `watchedEpisodes-${params.id}`;

    function loadWatchedEpisodes(): Record<string, EpisodeProgress> {
        try {
            const saved = localStorage.getItem(storageKey);
            return saved ? JSON.parse(saved) : {};
        } catch {
            return {};
        }
    }

    const [watchedEpisodes, setWatchedEpisodes] =
        createStore<Record<string, EpisodeProgress>>(
            loadWatchedEpisodes()
        );

    // Save episode progress
    function saveEpisodeProgress(
        id: number,
        watched: boolean,
        timestamp: number,
        duration: number
    ) {
        const progress: EpisodeProgress = {
            watched,
            timestamp,
            duration
        };

        setWatchedEpisodes(String(id), progress);

        localStorage.setItem(
            storageKey,
            JSON.stringify({
                ...watchedEpisodes,
                [id]: progress
            })
        );
    }

    // Toggle watched status
    function saveWatchedEpisode(id: number, watched: boolean, timestamp: number | null, epDuration: number | null | undefined) {
        const current = getWatchedEpisode(id);

        const duration = epDuration ?? current?.duration ?? 0;

        saveEpisodeProgress(
            id,
            watched,
            watched ? 0 : (timestamp ?? 0),
            duration
        );
    }

    // Retrieve episode progress
    function getWatchedEpisode(
        id: number
    ): EpisodeProgress | undefined {
        const episodes = watchedEpisodes[String(id)];

        return episodes;
    }

    // Retrieve all watched episodes
    function getAllWatchedEpisodes(): Record<string, EpisodeProgress> {
        return watchedEpisodes;
    }

    function isEpisodePlayable(episode: Episode): episode is PlayableEpisode {
        return !season().disabled && !!episode.url;
    }

    const playingEpisode = (): PlayableEpisode | undefined => {
        const videos = season().videos;

        if (
            videos != undefined &&
            searchParams.episodeId != undefined
        ) {
            const episode = videos.find(
                (video) => video.id === Number(searchParams.episodeId)
            );

            if (episode && isEpisodePlayable(episode)) {
                return episode;
            }
        }

        return undefined;
    };

    createEffect(() =>
        setFullScreen(playingEpisode() != undefined)
    );

    async function getSeasonEpisodes(): Promise<Season> {
        return await getSeasonDetail(Number(params.id)) || defaultSeason;
    }

    return (
        <div class="flex flex-col items-center w-full">
            <div class="flex flex-col mx-4 lg:flex-row lg:w-3/4 gap-4 mt-8 flex-wrap items-center lg:items-start justify-center">

                <div class="w-80 h-[480px]">
                    <ShowCover imageUrl={season().cover} disabled={season().disabled} />
                </div>

                <div class="flex-1 flex flex-col">
                    <p class="text-3xl">
                        {removeNumericPrefix(season().nom)}
                    </p>

                    <Show when={season().disabled}>
                        <div class="mt-2 rounded-md bg-slate-800 px-3 py-2 text-sm text-gray-200" role="status">Aquesta temporada no està disponible</div>
                    </Show>

                    <div class="flex flex-row justify-center flex-wrap mt-4 lg:justify-start">
                        <For each={season().videos}>
                            {(episode, i) => {
                                const progress = () =>
                                    getWatchedEpisode(episode.id);
                                const episodeDisabled = () => !isEpisodePlayable(episode);

                                return (
                                    <div
                                        class="w-full"
                                        onClick={() => {
                                            if (episodeDisabled()) return;

                                            setSearchParams({
                                                episodeId: episode.id
                                            });
                                        }}
                                    >
                                        <EpisodeCover
                                            thumbnail={episode.thumbnail}
                                            name={episode.nom}
                                            index={i() +1}
                                            description={episode.description}
                                            disabled={episodeDisabled()}

                                            watched={
                                                progress()?.watched ?? false
                                            }

                                            timestamp={
                                                progress()?.timestamp ?? 0
                                            }

                                            duration={
                                                progress()?.duration ?? 0
                                            }

                                            onWatchedChange={(watched) =>
                                                saveWatchedEpisode(
                                                    episode.id,
                                                    watched,
                                                    null,
                                                    null
                                                )
                                            }
                                        />
                                    </div>
                                );
                            }}
                        </For>
                    </div>
                </div>
            </div>

            <Show when={playingEpisode()}>
                {(episode) => (
                    <div class="w-full h-full fixed top-0 left-0 bg-black">
                        <VideoPlayer
                            url={episode().url}
                            title={episode().nom}
                            previousTimestamp={getWatchedEpisode(episode().id)?.timestamp || 0 }
                            goBack={() =>
                                setSearchParams(
                                    { episodeId: undefined },
                                    { replace: true }
                                )
                            }
                            onProgress={(timestamp, duration) => {
                                const roundedTimestamp = Math.round(timestamp);

                                if (roundedTimestamp % 5 == 0 && roundedTimestamp >= 60) {
                                    const persistedTimestamp = getWatchedEpisode(episode().id)?.timestamp

                                    if (persistedTimestamp != roundedTimestamp) {
                                        const watched = (roundedTimestamp / duration) > watch_percentage_to_completed
                                        saveWatchedEpisode(episode().id, watched, roundedTimestamp, duration)
                                    }
                                }
                            }
                            }
                        />
                    </div>
                )}
            </Show>
        </div>
    );
}
