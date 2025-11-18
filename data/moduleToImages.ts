import prisma from "@/prisma/client";

export const getImagesByModule = async (moduleId: number, moduleName: string) => {
    try {
        const images = await prisma.moduleToImage.findMany({
            where: {
                moduleId,
                moduleName
            }
        });
        return images;
    } catch {
        return null;
    }
}