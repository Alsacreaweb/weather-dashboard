import React from 'react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

const SkeletonLoader = () => {
    return (
        <>
            <div className="flex gap-2 lg:gap-3 overflow-hidden">
                {[...Array(5)].map((_, index) => (
                    <div key={index} className="flex flex-1 flex-col xl:flex-row justify-around items-center min-w-[9.5rem] p-2 bg-white rounded-lg text-sm xl:text-base">
                        <Skeleton circle={true} height={64} width={64} />
                        <Skeleton count={5} width={110} />
                    </div>
                ))}
            </div>
            <div className="flex flex-1 items-center justify-center min-h-[24rem] lg:min-h-[15rem] p-3 bg-white rounded-xl">
                Chargement des données…
            </div>
        </>
    );
};

export default SkeletonLoader;
