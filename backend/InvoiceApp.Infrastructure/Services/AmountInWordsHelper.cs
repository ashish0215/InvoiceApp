namespace InvoiceApp.Infrastructure.Services;

public static class AmountInWordsHelper
{
    private static readonly string[] Ones = { "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen" };
    private static readonly string[] Tens = { "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety" };

    public static string Convert(decimal amount)
    {
        var rupees = (long)Math.Floor(amount);
        var paise = (int)Math.Round((amount - rupees) * 100);

        if (rupees == 0 && paise == 0) return "Zero Rupees Only";

        var result = "";
        if (rupees > 0)
            result = ConvertToIndianSystem(rupees) + " Rupees";
        if (paise > 0)
            result += (result.Length > 0 ? " and " : "") + ConvertToIndianSystem(paise) + " Paise";

        return result.Trim() + " Only";
    }

    private static string ConvertToIndianSystem(long number)
    {
        if (number == 0) return "";
        if (number < 0) return "Minus " + ConvertToIndianSystem(-number);

        var result = "";

        if (number / 10000000 > 0)
        {
            result += ConvertToIndianSystem(number / 10000000) + " Crore ";
            number %= 10000000;
        }
        if (number / 100000 > 0)
        {
            result += ConvertToIndianSystem(number / 100000) + " Lakh ";
            number %= 100000;
        }
        if (number / 1000 > 0)
        {
            result += ConvertToIndianSystem(number / 1000) + " Thousand ";
            number %= 1000;
        }
        if (number / 100 > 0)
        {
            result += ConvertToIndianSystem(number / 100) + " Hundred ";
            number %= 100;
        }
        if (number > 0)
        {
            if (number < 20)
                result += Ones[number];
            else
            {
                result += Tens[number / 10];
                if (number % 10 > 0)
                    result += " " + Ones[number % 10];
            }
        }

        return result.Trim();
    }
}
