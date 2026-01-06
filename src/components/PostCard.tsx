import type { JSX } from 'react';
import Link from 'next/link';
import type { PostCardProps } from '@/types/content';

/**
 * Card component displaying a post preview with background image.
 */
export function PostCard({
  imageUrl,
  author,
  date,
  readTime,
  title,
  type,
  id,
}: PostCardProps): JSX.Element {
  return (
    <article
      className="group relative h-[420px] w-[300px] bg-cover bg-center md:w-[420px]"
      style={{ backgroundImage: `url(${imageUrl})` }}
    >
      <Link
        href={`/post/${id}`}
        className="absolute inset-0 z-10"
        aria-label={`Read ${title}`}
      >
        <span className="sr-only">Read {title}</span>
      </Link>
      <div className="flex w-full flex-col">
        <div className="mx-4 my-3 flex justify-start">
          <span className="font-sans text-[#dee5e3]">{author}</span>
        </div>
        <div className="mx-4 -mt-2 flex items-center justify-start">
          <time dateTime={date} className="font-sans text-xs text-[#dee5e3]">
            {date}
          </time>
          <span
            className="ml-1 h-[5px] w-[5px] rounded-full bg-[#dee5e3]"
            aria-hidden="true"
          />
          <span className="ml-1 font-sans text-xs text-[#dee5e3]">
            {readTime}
          </span>
        </div>
        <div className="absolute bottom-[52px] mx-4 -mt-2 flex justify-start">
          <span
            className="text-2xl leading-relaxed tracking-[0.1rem] text-[#cdc8c8] transition-colors group-hover:text-[#636565c2]"
            style={{ fontFamily: 'courier new' }}
          >
            {title}
          </span>
        </div>
        <div
          className="absolute -right-4 bottom-[40px] left-4 flex border-t-[0.2px] border-[#dee5e3] max-md:w-[271px] md:w-[380px]"
          aria-hidden="true"
        />
        <div className="absolute bottom-3 mx-4 flex flex-row items-center">
          <span className="text-[#dee5e3]">{type}</span>
        </div>
      </div>
    </article>
  );
}
