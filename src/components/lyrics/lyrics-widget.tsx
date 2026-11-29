import type { CSSProperties } from "react";

export type LyricsWidgetSize = "small" | "medium" | "large";
export type LyricsWidgetPlatform = "apple" | "android";
export type LyricsWidgetSurface = "home" | "lock";

export interface LyricsWidgetProps {
	size?: LyricsWidgetSize;
	platform?: LyricsWidgetPlatform;
	surface?: LyricsWidgetSurface;
	title?: string;
	artist?: string;
	lyric?: string;
	nextLine?: string;
	artworkUrl?: string;
}

/** A responsive visual widget that can be used to preview Apple- and Android-style layouts. */
export default function LyricsWidget({
	size = "medium",
	platform = "apple",
	surface = "home",
	title = "Midnight Signals",
	artist = "The Night Owls",
	lyric = "We found our way by following the stars",
	nextLine = "And let the quiet carry us home",
	artworkUrl,
}: LyricsWidgetProps) {
	const isSmall = size === "small";
	const isLarge = size === "large";
	const artworkStyle: CSSProperties = artworkUrl
		? { backgroundImage: `linear-gradient(145deg, #17132b33, #17132b99), url("${artworkUrl}")` }
		: {};

	return (
		<>
			<style>{`
				.lyrics-widget {
					--widget-radius: 26px;
					box-sizing: border-box;
					position: relative;
					display: flex;
					flex-direction: column;
					justify-content: space-between;
					overflow: hidden;
					width: 100%;
					min-width: 0;
					aspect-ratio: 1;
					padding: 18px;
					color: #fff;
					font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
					background: radial-gradient(ellipse at 82% 4%, #a879db 0, transparent 44%), linear-gradient(145deg, #342559 0%, #17152b 72%);
					border: 1px solid #ffffff20;
					border-radius: var(--widget-radius);
					box-shadow: 0 12px 32px #17152b26;
				}
				.lyrics-widget[data-platform="android"] { --widget-radius: 28px; }
				.lyrics-widget[data-platform="apple"][data-surface="lock"] { backdrop-filter: blur(18px); }
				.lyrics-widget[data-platform="android"][data-surface="lock"] { border-radius: 24px; background-color: #27213cdd; }
				.lyrics-widget[data-size="medium"] { aspect-ratio: 2.05 / 1; }
				.lyrics-widget[data-size="large"] { aspect-ratio: 1 / 1.08; }
				.lyrics-widget__top, .lyrics-widget__footer { display: flex; align-items: center; gap: 10px; min-width: 0; }
				.lyrics-widget__art {
					display: grid;
					flex: 0 0 auto;
					place-items: center;
					width: 38px;
					height: 38px;
					border-radius: 12px;
					color: #fff;
					background: linear-gradient(145deg, #f3a77c, #9b64c9 55%, #485b9c);
					background-position: center;
					background-size: cover;
					font-size: 19px;
				}
				.lyrics-widget__meta { overflow: hidden; min-width: 0; }
				.lyrics-widget__title, .lyrics-widget__artist { overflow: hidden; margin: 0; text-overflow: ellipsis; white-space: nowrap; }
				.lyrics-widget__title { font-size: 12px; font-weight: 700; }
				.lyrics-widget__artist { margin-top: 2px; color: #ffffffa6; font-size: 10px; }
				.lyrics-widget__label { margin: 0 0 7px; color: #e0c8ff; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
				.lyrics-widget__line { margin: 0; font-size: clamp(15px, 4vw, 21px); font-weight: 700; line-height: 1.23; letter-spacing: -.025em; }
				.lyrics-widget__next { margin: 5px 0 0; color: #ffffffa6; font-size: 12px; line-height: 1.35; }
				.lyrics-widget__play { display: grid; flex: 0 0 auto; place-items: center; width: 30px; height: 30px; margin-left: auto; border: 1px solid #ffffff3b; border-radius: 50%; color: #fff; background: #ffffff12; font-size: 11px; }
				.lyrics-widget[data-size="small"] { padding: 15px; }
				.lyrics-widget[data-size="small"] .lyrics-widget__top { gap: 8px; }
				.lyrics-widget[data-size="small"] .lyrics-widget__art { width: 32px; height: 32px; border-radius: 10px; }
				.lyrics-widget[data-size="small"] .lyrics-widget__title { font-size: 10px; }
				.lyrics-widget[data-size="small"] .lyrics-widget__artist { font-size: 9px; }
				.lyrics-widget[data-size="small"] .lyrics-widget__label { margin-bottom: 5px; font-size: 8px; }
				.lyrics-widget[data-size="small"] .lyrics-widget__line { font-size: clamp(14px, 4vw, 17px); }
				.lyrics-widget[data-size="small"] .lyrics-widget__next { display: none; }
				.lyrics-widget[data-size="large"] { padding: 22px; }
				.lyrics-widget[data-size="large"] .lyrics-widget__art { width: 44px; height: 44px; }
				.lyrics-widget[data-size="large"] .lyrics-widget__line { font-size: clamp(22px, 6vw, 30px); }
				.lyrics-widget[data-size="large"] .lyrics-widget__next { margin-top: 10px; font-size: 15px; }
				@media (max-width: 260px) {
					.lyrics-widget { padding: 12px; }
					.lyrics-widget__play { display: none; }
					.lyrics-widget__line { font-size: 15px; }
				}
			`}</style>
			<section
				className="lyrics-widget"
				data-size={size}
				data-platform={platform}
				data-surface={surface}
				aria-label={`${size} ${platform} ${surface} screen lyrics widget`}
			>
				<div className="lyrics-widget__top">
					<div className="lyrics-widget__art" style={artworkStyle} aria-hidden="true">{artworkUrl ? null : "♫"}</div>
					<div className="lyrics-widget__meta">
						<p className="lyrics-widget__title">{title}</p>
						<p className="lyrics-widget__artist">{artist}</p>
					</div>
					<span className="lyrics-widget__play" aria-hidden="true">▶</span>
				</div>

				<div>
					<p className="lyrics-widget__label">Now playing · lyrics</p>
					<p className="lyrics-widget__line">“{lyric}”</p>
					{!isSmall && <p className="lyrics-widget__next">{nextLine}</p>}
				</div>

				{isLarge && (
					<div className="lyrics-widget__footer">
						<div className="lyrics-widget__art" style={artworkStyle} aria-hidden="true">{artworkUrl ? null : "♫"}</div>
						<div className="lyrics-widget__meta">
							<p className="lyrics-widget__title">{title}</p>
							<p className="lyrics-widget__artist">Synced lyrics</p>
						</div>
						<span className="lyrics-widget__play" aria-hidden="true">Ⅱ</span>
					</div>
				)}
			</section>
		</>
	);
}
