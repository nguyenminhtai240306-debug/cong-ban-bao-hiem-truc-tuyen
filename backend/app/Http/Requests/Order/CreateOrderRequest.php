<?php

namespace App\Http\Requests\Order;

use App\Models\Quote;
use App\Support\VietnamPhone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

class CreateOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $normalizedPhone = VietnamPhone::normalize($this->input('owner_phone')) ?? $this->input('owner_phone');

        $rawPlate = $this->input('license_plate');
        $normalizedPlate = is_string($rawPlate)
            ? mb_strtoupper(preg_replace('/\s+/', ' ', trim($rawPlate)))
            : null;

        $rawChassis = $this->input('chassis_number');
        $normalizedChassis = is_string($rawChassis) ? mb_strtoupper(trim($rawChassis)) : null;

        $rawEngine = $this->input('engine_number');
        $normalizedEngine = is_string($rawEngine) ? mb_strtoupper(trim($rawEngine)) : null;

        $rawDate = $this->input('start_date');
        $normalizedDate = $rawDate;
        if (is_string($rawDate)) {
            $trimmedDate = trim($rawDate);
            if (preg_match('/^(\d{2})\/(\d{2})\/(\d{4})$/', $trimmedDate)) {
                try {
                    $parsed = Carbon::createFromFormat('d/m/Y', $trimmedDate);
                    if ($parsed && $parsed->format('d/m/Y') === $trimmedDate) {
                        $normalizedDate = $parsed->toDateString();
                    }
                } catch (\Throwable) {
                    $normalizedDate = $trimmedDate;
                }
            } else {
                $normalizedDate = $trimmedDate;
            }
        }

        $quoteCode = is_string($this->input('quote_code')) ? trim($this->input('quote_code')) : null;
        $productType = $this->input('product_type');
        if (! is_string($productType) || trim($productType) === '') {
            if ($quoteCode) {
                $productType = Quote::query()->where('quote_code', $quoteCode)->value('product_type') ?: Quote::PRODUCT_MOTORBIKE;
            } else {
                $productType = Quote::PRODUCT_MOTORBIKE;
            }
        } else {
            $productType = strtolower(trim($productType));
        }

        $this->merge([
            'product_type' => $productType,
            'quote_code' => $quoteCode,
            'start_date' => $normalizedDate,
            'destination' => is_string($this->input('destination')) ? trim($this->input('destination')) : $this->input('destination'),
            'owner_name' => is_string($this->input('owner_name')) ? trim($this->input('owner_name')) : $this->input('owner_name'),
            'owner_phone' => $normalizedPhone,
            'owner_email' => is_string($this->input('owner_email')) ? mb_strtolower(trim($this->input('owner_email'))) : $this->input('owner_email'),
            'owner_address' => is_string($this->input('owner_address')) ? trim($this->input('owner_address')) : $this->input('owner_address'),
            'license_plate' => $normalizedPlate !== '' ? $normalizedPlate : null,
            'chassis_number' => $normalizedChassis !== '' ? $normalizedChassis : null,
            'engine_number' => $normalizedEngine !== '' ? $normalizedEngine : null,
        ]);
    }

    public function rules(): array
    {
        $hasQuoteCode = filled($this->input('quote_code'));
        $isTravel = $this->input('product_type') === Quote::PRODUCT_TRAVEL;

        $common = [
            'product_type' => ['required', Rule::in([Quote::PRODUCT_MOTORBIKE, Quote::PRODUCT_TRAVEL])],
            'quote_code' => ['nullable', 'string', 'max:40'],
            'owner_name' => ['required', 'string', 'min:2', 'max:120'],
            'owner_phone' => ['required', 'string', 'regex:'.VietnamPhone::REGEX],
            'owner_email' => ['required', 'string', 'email:rfc', 'max:150'],
            'owner_address' => ['required', 'string', 'min:5', 'max:255'],
            'agreed_terms' => ['required', 'accepted'],
        ];

        if ($isTravel) {
            return array_merge($common, [
                'travel_package_id' => [
                    $hasQuoteCode ? 'nullable' : 'required',
                    'integer',
                    Rule::exists('travel_packages', 'id')->where('is_active', true),
                ],
                'trip_days' => [$hasQuoteCode ? 'nullable' : 'required', 'integer', 'min:1', 'max:30'],
                'travelers_count' => [$hasQuoteCode ? 'nullable' : 'required', 'integer', 'min:1', 'max:10'],
                'start_date' => [$hasQuoteCode ? 'nullable' : 'required', 'date', 'after_or_equal:today'],
                'destination' => ['required', 'string', 'min:2', 'max:120'],
                'travelers' => ['nullable', 'array', 'max:10'],
                'travelers.*.name' => ['required_with:travelers', 'string', 'min:2', 'max:120'],
                'travelers.*.id_number' => ['nullable', 'string', 'max:30'],
                'travelers.*.dob' => ['nullable', 'date'],
            ]);
        }

        return array_merge($common, [
            'vehicle_type_id' => [
                $hasQuoteCode ? 'nullable' : 'required',
                'integer',
                Rule::exists('vehicle_types', 'id')->where('is_active', true),
            ],
            'years' => [$hasQuoteCode ? 'nullable' : 'required', 'integer', 'min:1', 'max:3'],
            'start_date' => [$hasQuoteCode ? 'nullable' : 'required', 'date', 'after_or_equal:today'],

            // Bien so xe may VN (VD: 59X1-234.56, 29AA-123.45, 59X1-2345) hoac nhap so khung + so may neu chua co bien so
            'license_plate' => [
                'nullable',
                'string',
                'max:30',
                'regex:/^\d{2}[-\s]?[A-Z]{1,2}\d?[-\s]?(?:\d{3}\.\d{2}|\d{4,5})$/',
            ],
            'chassis_number' => [
                'required_without:license_plate',
                'nullable',
                'string',
                'min:5',
                'max:50',
                'regex:/^[A-Z0-9\-]+$/',
            ],
            'engine_number' => [
                'required_without:license_plate',
                'nullable',
                'string',
                'min:5',
                'max:50',
                'regex:/^[A-Z0-9\-]+$/',
            ],
        ]);
    }

    public function messages(): array
    {
        return [
            'vehicle_type_id.required' => 'Vui lòng chọn loại xe.',
            'vehicle_type_id.exists' => 'Loại xe không hợp lệ hoặc đã ngừng áp dụng.',
            'years.required' => 'Vui lòng chọn thời hạn bảo hiểm.',
            'years.min' => 'Thời hạn bảo hiểm từ 1 đến 3 năm.',
            'years.max' => 'Thời hạn bảo hiểm từ 1 đến 3 năm.',
            'travel_package_id.required' => 'Vui lòng chọn gói bảo hiểm du lịch.',
            'travel_package_id.exists' => 'Gói bảo hiểm du lịch không hợp lệ.',
            'trip_days.required' => 'Vui lòng chọn số ngày đi.',
            'trip_days.min' => 'Thời gian chuyến đi từ 1 đến 30 ngày.',
            'trip_days.max' => 'Thời gian chuyến đi từ 1 đến 30 ngày.',
            'travelers_count.required' => 'Vui lòng chọn số người tham gia.',
            'travelers_count.min' => 'Số người tham gia từ 1 đến 10 người.',
            'travelers_count.max' => 'Số người tham gia từ 1 đến 10 người.',
            'destination.required' => 'Vui lòng nhập điểm đến trong nước (ví dụ: Đà Lạt, Phú Quốc...).',
            'destination.min' => 'Tên điểm đến cần ít nhất 2 ký tự.',
            'travelers.*.name.required_with' => 'Vui lòng nhập họ tên đầy đủ cho từng người được bảo hiểm.',
            'travelers.*.name.min' => 'Họ tên người được bảo hiểm cần ít nhất 2 ký tự.',
            'start_date.required' => 'Vui lòng chọn ngày bắt đầu hiệu lực.',
            'start_date.after_or_equal' => 'Ngày bắt đầu hiệu lực không được nằm trong quá khứ.',

            'owner_name.required' => 'Vui lòng nhập họ và tên.',
            'owner_name.min' => 'Họ và tên cần ít nhất 2 ký tự.',
            'owner_phone.required' => 'Vui lòng nhập số điện thoại.',
            'owner_phone.regex' => 'Số điện thoại không đúng đầu số nhà mạng Việt Nam (10 số).',
            'owner_email.required' => 'Vui lòng nhập địa chỉ email nhận giấy chứng nhận.',
            'owner_email.email' => 'Địa chỉ email không đúng định dạng.',
            'owner_address.required' => 'Vui lòng nhập địa chỉ liên hệ.',
            'owner_address.min' => 'Địa chỉ quá ngắn, vui lòng nhập đầy đủ hơn.',

            'license_plate.regex' => 'Biển số xe không đúng định dạng Việt Nam (ví dụ: 59X1-234.56 hoặc 29AA-123.45).',
            'chassis_number.required_without' => 'Vui lòng nhập biển số xe, hoặc nhập đầy đủ cả số khung và số máy.',
            'chassis_number.min' => 'Số khung cần ít nhất 5 ký tự.',
            'chassis_number.regex' => 'Số khung chỉ gồm chữ cái không dấu, chữ số và dấu gạch ngang.',
            'engine_number.required_without' => 'Vui lòng nhập biển số xe, hoặc nhập đầy đủ cả số khung và số máy.',
            'engine_number.min' => 'Số máy cần ít nhất 5 ký tự.',
            'engine_number.regex' => 'Số máy chỉ gồm chữ cái không dấu, chữ số và dấu gạch ngang.',

            'agreed_terms.required' => 'Bạn cần đồng ý với Quy tắc bảo hiểm và Chính sách xử lý dữ liệu cá nhân.',
            'agreed_terms.accepted' => 'Bạn cần đồng ý với Quy tắc bảo hiểm và Chính sách xử lý dữ liệu cá nhân.',
        ];
    }
}
