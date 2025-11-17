import ContentfulImage from "@/lib/contentful-image";
import type { Author } from "@/lib/schemas";

export default function Avatar({
  name,
  picture,
}: {
  name: string;
  picture: Author["picture"];
}) {
  return (
    <div className="flex items-center">
      <div className="mr-4 w-12 h-12">
        {picture && <ContentfulImage
          alt={name}
          className="object-cover h-full rounded-full"
          height={48}
          width={48}
          src={picture.url}
        />}
      </div>
      <div className="text-xl font-bold">{name}</div>
    </div>
  );
}
