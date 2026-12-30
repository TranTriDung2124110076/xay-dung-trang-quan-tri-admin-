<?php

namespace App\Console\Commands;

use App\Services\WalletInterestService;
use Illuminate\Console\Command;

class AccrueWalletInterest extends Command
{
    protected $signature = 'wallets:accrue-interest';

    protected $description = 'Accrue and credit estimated interest for VND bank wallets';

    public function handle(WalletInterestService $interestService): int
    {
        $credited = $interestService->accrueAll();

        $this->info("Processed bank wallet interest; credited interest for {$credited} wallet(s).");

        return self::SUCCESS;
    }
}
