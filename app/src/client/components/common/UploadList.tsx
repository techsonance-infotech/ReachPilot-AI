import { Globe } from "lucide-react";

type UploadListProps = {
  buttonTitle: string;
  link: string;
  title: string;
};

export const UploadList = ({ buttonTitle, link, title }: UploadListProps) => {
  return (
    <div className="w-full py-8">
      <Globe className="mx-auto h-8 w-8 text-zinc-600" />
      <p className="my-3 text-center text-sm text-zinc-500">{title}</p>
      <div className="my-3 flex justify-center">
        <a
          href={link}
          className={`mx-auto rounded-md border bg-[#2563eb] px-8 py-2 text-sm font-medium text-white hover:bg-[#1d4ed8]`}>
          {buttonTitle}
        </a>
      </div>
    </div>
  );
};
