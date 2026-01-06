'use client';

import type { JSX } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { SITE_CONFIG } from '@/config/site';

export default function AboutPage(): JSX.Element {
  return (
    <main className="flex flex-col">
      {/* Section 1 - Hero */}
      <section className="relative w-full md:h-[850px]">
        <div className="mx-7 flex flex-col justify-center md:mx-[70px] md:flex-row">
          {/* Desktop Image */}
          <div className="hidden h-auto md:flex md:w-1/2">
            <Image
              src="/images/about_1_ellegiacally_rotten.jpg"
              alt="About elegiacal & rotten"
              width={1450}
              height={1600}
              className="h-[104%]"
              priority
            />
          </div>

          {/* Content */}
          <div
            className="flex w-full flex-col items-center justify-center bg-cover text-center font-medium max-md:pb-[240px] max-md:text-center md:w-1/2 md:py-16"
            style={{
              fontFamily: 'courier new',
              backgroundImage: "url('/images/about_2_ellegiacally_rotten.jpg')",
              backgroundSize: 'cover',
            }}
          >
            <span className="flex items-center justify-center text-3xl leading-relaxed tracking-[0.6rem] text-[#dee5e3] md:mt-[90px] md:text-5xl">
              elegiacal
            </span>
            <span className="items-center justify-center text-3xl tracking-[0.6rem] text-[#dee5e3] md:text-5xl">
              &amp; rotten
            </span>
            <p
              className="my-4 text-lg text-[#dee5e3] md:my-8 md:text-2xl"
              style={{ fontFamily: 'Raleway' }}
            >
              {SITE_CONFIG.tagline}
            </p>

            {/* Desktop Description */}
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ ease: 'easeInOut', duration: 1.5 }}
              className="relative mx-2 hidden items-center justify-center text-center text-sm leading-6 text-[#dee5e3] md:mx-10 md:block md:text-[17px] md:leading-8"
              style={{ whiteSpace: 'pre-line', fontFamily: 'Raleway' }}
            >
              Living in this world has been difficult and brilliant at times.
              This is a <br /> platform where poets and all kinds of writers can
              come together <br />
              and poetically express themselves. Hence, the existence of the{' '}
              <br /> forum for all people. <br />
              Join the forum to post your own words. If you would like your
              <br /> words to be on the home page you can trigger a vote in the
              forum.
            </motion.p>

            {/* Mobile Description */}
            <p
              className="relative block w-[300px] items-center justify-center text-center text-[#7d8180c8] md:hidden"
              style={{ whiteSpace: 'pre-line', fontFamily: 'Raleway' }}
            >
              Living in this world has been difficult and brilliant at times.
              This is a platform where poets and all kinds of writers can come
              together and poetically express themselves. Hence, the existence
              of the forum for all people. Join the forum to post your own
              words. If you would like your words to be on the home page you can
              trigger a vote in the forum.
            </p>
            <div className="h-[120px] w-full bg-transparent py-10" />
          </div>
        </div>
      </section>

      {/* Section 2 - Story */}
      <section
        className="relative flex w-full bg-cover bg-right-top md:h-[1800px]"
        style={{
          backgroundImage: "url('/images/about_3_ellegiacally_rotten.jpg')",
        }}
      >
        <div className="my-8 flex w-full flex-col gap-2 px-4 md:mx-auto md:my-32 md:w-[900px]">
          <h2
            className="text-3xl leading-relaxed tracking-[0.2rem] text-[#dee5e3] md:text-5xl"
            style={{ fontFamily: 'Raleway' }}
          >
            Who am I?
          </h2>
          <span
            className="pt-3 text-lg font-bold text-[#dee5e3] md:text-2xl"
            style={{ fontFamily: 'courier new' }}
          >
            Un transit nocturne
          </span>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ ease: 'easeInOut', duration: 1.5 }}
            className="my-4 text-[24px] leading-6 text-[#dee5e3] sm:tracking-[0.1rem] md:my-7 md:text-lg md:leading-7"
          >
            <span
              className="flex justify-center text-center"
              style={{ fontFamily: 'Raleway' }}
            >
              Le vol de 20h au départ de Marbella partira vers Barcelone. Une
              mère et son enfant se préparent pour le vol. Une fois qu&apos;ils
              ont atteint l&apos;aéroport et pris l&apos;avion, l&apos;enfant
              ressent une énergie qui n&apos;est pas vraiment joyeuse, mais
              plutôt noire. L&apos;avion était vide, ils ont donc pu
              s&apos;asseoir n&apos;importe où. La mère s&apos;est mise à
              pleurer, l&apos;enfant concerné a conquis la mère. Elle explique
              qu&apos;ils vont avoir un transit quand ils arriveront à
              Barcelone. L&apos;enfant, innocent, sourit et explique à la mère
              qu&apos;elle ne devrait pas être triste, car Marbella n&apos;a pas
              de vol direct vers sa destination finale. La mère sourit et serre
              l&apos;enfant dans ses bras. Elle ne peut pas révéler la vérité.
              Les mots sont tirés de sa bouche et enfoncés dans ses poumons, son
              souffle est étouffé comme si un ventilateur s&apos;était éteint.
              La ténacité, une qualité merveilleuse chez une mère, supprime le
              blocage du tuyau. La mère explique à l&apos;enfant que le transit
              l&apos;achemine vers un autre avion. L&apos;enfant sourit et dit
              que ce n&apos;est pas un problème, car la destination est la même.
            </span>

            <span
              className="flex justify-center pt-4 text-center"
              style={{ fontFamily: 'Raleway' }}
            >
              La mère se noie dans ses propres larmes, l&apos;enfant prend une
              serviette et retire les larmes de ses joues. L&apos;enfant lui
              tend la crème pour les lèvres et dit : « voilà maman, tes lèvres
              sont gercées et je détesterais te voir saigner ». La mère regarde
              son enfant droit dans les yeux, sa pupille aussi petite qu&apos;un
              grain de sable. La concentration n&apos;a jamais été aussi claire,
              elle explique que la destination est différente, qu&apos;elle est
              très malade et qu&apos;elle a besoin d&apos;une clinique
              spécialisée pour la soigner. La mère qui flotte dans ses propres
              larmes dit « Je suis une si mauvaise mère et je suis vraiment
              désolée, j&apos;espère qu&apos;un jour tu pourras me pardonner. ».
              L&apos;enfant sourit et dit : « Pardonne-toi? Pourquoi ? Je ne
              voudrais pas
            </span>
            <span
              className="flex justify-center text-center"
              style={{ fontFamily: 'Raleway' }}
            >
              te voir saigner. »
            </span>
          </motion.div>

          <span
            className="flex justify-center text-center text-[24px] leading-6 italic sm:tracking-[0.1rem] md:text-lg md:leading-7"
            style={{ fontFamily: 'Raleway' }}
          >
            Rien n&apos;est pire que de réaliser combien de pertes existent dans
            ce monde. Le bonheur n&apos;existe pas que par la façon dont nous
            percevons la réalité. La vérité est que la réalité est
            incroyablement sombre, la seule différence entre les personnes
            heureuses et les personnes tristes est la façon dont on raisonne la
            vérité.
          </span>

          <span
            className="flex justify-center pt-4 text-center text-[24px] leading-6 sm:tracking-[0.1rem] md:text-lg md:leading-7"
            style={{ fontFamily: 'Raleway' }}
          >
            Une fois dans l&apos;avion, l&apos;agent de bord rencontre la mère
            et, après la paperasse, explique le processus à l&apos;enfant.
            L&apos;enfant serre dans ses bras la mère, exprime tout l&apos;amour
            qu&apos;il peut, sourit et fait des signes comme elle pleure.
            L&apos;agent de bord assiste l&apos;enfant jusqu&apos;à ce
            qu&apos;il atteigne l&apos;avion où un autre agent de bord est
            désormais responsable de l&apos;enfant. Une fois seul l&apos;enfant
            pleure et ne s&apos;arrête jamais. Le vol approche de la destination
            et l&apos;enfant n&apos;a plus de larmes à pleurer. L&apos;enfant
            récupère les sacs à l&apos;aide d&apos;un dispositif jusqu&apos;à
            l&apos;arrivée du père.
          </span>

          <span
            className="flex justify-center pt-4 text-center text-[24px] leading-6 sm:tracking-[0.1rem] md:text-lg md:leading-7"
            style={{ fontFamily: 'Raleway' }}
          >
            Sur le chemin du retour, le père ignore l&apos;enfant, il
            n&apos;explique pas et n&apos;éclate pas, rien. Il est évident que
            le père est blessé, mais l&apos;enfant l&apos;est aussi, mais ce
            n&apos;est pas quelque chose que le père apprend jusqu&apos;à ce
            qu&apos;il soit trop tard.
          </span>

          <span
            className="flex justify-center text-center text-[24px] leading-6 italic sm:tracking-[0.1rem] md:text-lg md:leading-7"
            style={{ fontFamily: 'Raleway' }}
          >
            Aucune approche poétique, rien, car pourquoi glamouriser le mode de
            livraison. Livraison pour ce que vous pouvez demander ? Livraison
            pour destruction. À qui l&apos;enfant peut-il s&apos;en prendre ?
          </span>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ ease: 'easeInOut', duration: 1.5 }}
            className="my-[70px]"
          >
            <Link
              className="rounded-none border-white bg-white p-4 px-6 text-black transition-colors hover:bg-[#adaeae]"
              href="/"
              style={{ fontFamily: 'Raleway', fontSize: '16px' }}
            >
              words?
            </Link>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
