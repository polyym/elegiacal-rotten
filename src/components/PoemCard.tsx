import type { JSX } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { PoemCardProps } from '@/types/content';

/**
 * Card component displaying a poem with side-by-side image and details.
 */
export function PoemCard({
  imageUrl,
  id,
  date,
  readTime,
  title,
  type,
  description,
  author,
}: PoemCardProps): JSX.Element {
  return (
    <article className="m-2 flex w-full justify-center px-2 py-5">
      <div className="md:mx-8 md:flex md:max-w-5xl">
        {/* Cover Image */}
        <div className="lg:w-1/2">
          <div
            className="h-80 bg-cover md:h-[420px] md:w-[430px]"
            style={{ backgroundImage: `url(${imageUrl})` }}
            role="img"
            aria-label={`Cover image for ${title}`}
          />
        </div>

        {/* Details Panel */}
        <div
          className="relative h-[420px] w-[400px] bg-cover bg-center p-2 max-md:w-[350px]"
          style={{
            backgroundImage: "url('/images/post_ellegiacally_rotten.jpg')",
          }}
        >
          <div className="flex w-full flex-col">
            {/* Author Avatar */}
            <div className="mx-4 my-3 ml-4 flex justify-start">
              <Image
                className="rounded-full"
                src={author.imageUrl}
                alt={`${author.name}'s profile picture`}
                width={50}
                height={50}
              />
            </div>

            {/* Date and Read Time */}
            <div className="mx-4 -mt-[40px] ml-[80px] flex items-center justify-start">
              <span className="font-sans text-xs text-[#dee5e3]">{date}</span>
              <span className="ml-1 h-[5px] w-[5px] rounded-full bg-[#dee5e3]" />
              <span className="ml-1 font-sans text-xs text-[#dee5e3]">
                {readTime} read
              </span>
            </div>

            {/* Title */}
            <div className="mx-4 flex justify-start p-5">
              <Link
                className="text-2xl font-semibold text-[#cdc8c8] hover:text-[#636565c2]"
                href={`/post/${id}`}
                style={{ fontFamily: 'courier new' }}
              >
                {title}
              </Link>
            </div>

            {/* Description */}
            <Link
              className="text-md ml-7 leading-relaxed tracking-[0.1rem] text-[#727171]"
              href={`/post/${id}`}
            >
              {description}
            </Link>

            {/* Divider */}
            <div className="absolute -right-4 bottom-[40px] left-4 flex border-t-[0.2px] border-[#dee5e3] max-md:w-[331px] md:w-[370px]" />

            {/* Type Badge */}
            <div className="absolute bottom-3 mx-4 flex flex-row items-center">
              <p className="text-[#dee5e3]">{type}</p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
