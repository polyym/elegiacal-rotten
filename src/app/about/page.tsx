import type { JSX } from 'react';
import { Raleway } from 'next/font/google';
import Image from 'next/image';
import Link from 'next/link';
import { Backdrop } from '@/components/Backdrop';
import { pageMetadata } from '@/lib/metadata';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/site';
import button from '@/styles/button.module.css';
import styles from './page.module.css';

export const metadata = pageMetadata({
	title: 'About',
	description: `About the necrosis behind ${SITE_NAME}.`,
	path: '/about'
});

const FEATURE_IMAGE = { src: '/Images/about_1_ellegiacally_rotten.jpg', width: 3000, height: 1231 };
const STORY_IMAGE = '/Images/about_3_ellegiacally_rotten.jpg';

// A narrow no-break space (U+202F), as French sets inside « » and before ? and !
const NARROW_SPACE = '\u{202F}';

// The body typeface's italics, which no other page uses. With a preload, every
// page that links here would fetch them along with this page's data
const ralewayItalic = Raleway({
	subsets: ['latin'],
	style: 'italic',
	display: 'swap',
	preload: false
});

export default function AboutPage(): JSX.Element {
	return (
		<>
			<section className={styles.intro}>
				<div className={styles.introRow}>
					{/* A little more than it is drawn: the screen's width below 64rem, then three fifths of it */}
					<Image
						{...FEATURE_IMAGE}
						alt=""
						sizes="(min-width: 64rem) 60vw, 100vw"
						preload
						className={styles.figureImage}
					/>
					<div className={styles.panel}>
						<h1 className={styles.name}>
							<span>elegiacal</span>
							<span>&amp; rotten</span>
						</h1>
						<p className={styles.tagline}>{SITE_TAGLINE}</p>
						<p className={`${styles.description} rise`}>
							Living in this world has been difficult and brilliant at times.
						</p>
					</div>
				</div>
			</section>

			<section className={styles.story}>
				<Backdrop src={STORY_IMAGE} sizes="100vw" className={styles.storyPicture} />
				<div className={styles.storyInner}>
					<h2 className={styles.storyHeading}>Who am I?</h2>
					<h3 lang="fr" className={styles.storyTitle}>
						Un transit nocturne
					</h3>

					{/*
					 * French spacing: NARROW_SPACE after « and before », and before a ?
					 * where the original text has a space; &nbsp; (a no-break space)
					 * before :. They keep each mark on the line of the words it belongs to.
					 */}
					<div lang="fr" className={`${styles.passage} rise`}>
						<p className={styles.line}>
							Le vol de 20h au départ de Marbella partira vers Barcelone. Une mère et son enfant se
							préparent pour le vol. Une fois qu'ils ont atteint l'aéroport et pris l'avion,
							l'enfant ressent une énergie qui n'est pas vraiment joyeuse, mais plutôt noire.
							L'avion était vide, ils ont donc pu s'asseoir n'importe où. La mère s'est mise à
							pleurer, l'enfant concerné a conquis la mère. Elle explique qu'ils vont avoir un
							transit quand ils arriveront à Barcelone. L'enfant, innocent, sourit et explique à la
							mère qu'elle ne devrait pas être triste, car Marbella n'a pas de vol direct vers sa
							destination finale. La mère sourit et serre l'enfant dans ses bras. Elle ne peut pas
							révéler la vérité. Les mots sont tirés de sa bouche et enfoncés dans ses poumons, son
							souffle est étouffé comme si un ventilateur s'était éteint. La ténacité, une qualité
							merveilleuse chez une mère, supprime le blocage du tuyau. La mère explique à l'enfant
							que le transit l'achemine vers un autre avion. L'enfant sourit et dit que ce n'est pas
							un problème, car la destination est la même.
						</p>
						<p className={`${styles.line} ${styles.spaced}`}>
							La mère se noie dans ses propres larmes, l'enfant prend une serviette et retire les
							larmes de ses joues. L'enfant lui tend la crème pour les lèvres et dit&nbsp;: «
							{NARROW_SPACE}voilà maman, tes lèvres sont gercées et je détesterais te voir saigner
							{NARROW_SPACE}». La mère regarde son enfant droit dans les yeux, sa pupille aussi
							petite qu'un grain de sable. La concentration n'a jamais été aussi claire, elle
							explique que la destination est différente, qu'elle est très malade et qu'elle a
							besoin d'une clinique spécialisée pour la soigner. La mère qui flotte dans ses propres
							larmes dit «{NARROW_SPACE}Je suis une si mauvaise mère et je suis vraiment désolée,
							j'espère qu'un jour tu pourras me pardonner.{NARROW_SPACE}». L'enfant sourit et
							dit&nbsp;: «{NARROW_SPACE}Pardonne-toi? Pourquoi{NARROW_SPACE}? Je ne voudrais pas te
							voir saigner.{NARROW_SPACE}»
						</p>
					</div>

					<p lang="fr" className={`${styles.line} ${styles.aside} ${ralewayItalic.className}`}>
						Rien n'est pire que de réaliser combien de pertes existent dans ce monde. Le bonheur
						n'existe pas que par la façon dont nous percevons la réalité. La vérité est que la
						réalité est incroyablement sombre, la seule différence entre les personnes heureuses et
						les personnes tristes est la façon dont on raisonne la vérité.
					</p>

					<p lang="fr" className={`${styles.line} ${styles.aside} ${styles.spaced}`}>
						Une fois dans l'avion, l'agent de bord rencontre la mère et, après la paperasse,
						explique le processus à l'enfant. L'enfant serre dans ses bras la mère, exprime tout
						l'amour qu'il peut, sourit et fait des signes comme elle pleure. L'agent de bord assiste
						l'enfant jusqu'à ce qu'il atteigne l'avion où un autre agent de bord est désormais
						responsable de l'enfant. Une fois seul l'enfant pleure et ne s'arrête jamais. Le vol
						approche de la destination et l'enfant n'a plus de larmes à pleurer. L'enfant récupère
						les sacs à l'aide d'un dispositif jusqu'à l'arrivée du père.
					</p>

					<p lang="fr" className={`${styles.line} ${styles.aside} ${styles.spaced}`}>
						Sur le chemin du retour, le père ignore l'enfant, il n'explique pas et n'éclate pas,
						rien. Il est évident que le père est blessé, mais l'enfant l'est aussi, mais ce n'est
						pas quelque chose que le père apprend jusqu'à ce qu'il soit trop tard.
					</p>

					<p lang="fr" className={`${styles.line} ${styles.aside} ${ralewayItalic.className}`}>
						Aucune approche poétique, rien, car pourquoi glamouriser le mode de livraison. Livraison
						pour ce que vous pouvez demander{NARROW_SPACE}? Livraison pour destruction. À qui
						l'enfant peut-il s'en prendre{NARROW_SPACE}?
					</p>

					{/* To the poems, as on the Wix site */}
					<div className={styles.wordsRow}>
						<Link href="/poems" className={`${button.button} ${button.filled}`}>
							words?
						</Link>
					</div>
				</div>
			</section>
		</>
	);
}
